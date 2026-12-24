import { load as loadYaml } from 'js-yaml'
import {
  NodeCategory,
  SecurityRisk,
  WorkflowPreset,
} from '../types/workflow'
import {
  formatRawPreview,
  ScanNodeInput,
  scanWorkflowSecurity,
} from '../security/scanner'
import { layoutWorkflowGraph, RawGraphEdge, RawGraphNode } from './layout'

interface DifyNodeRaw {
  id?: string
  type?: string
  data?: Record<string, unknown>
}

interface DifyEdgeRaw {
  id?: string
  source?: string
  target?: string
  sourceHandle?: string
  data?: Record<string, unknown>
}

function mapDifyNodeType(rawType: string): {
  category: NodeCategory
  categoryLabel: string
} {
  const t = rawType.toLowerCase().trim()
  switch (t) {
    case 'start':
    case 'trigger':
      return { category: 'trigger', categoryLabel: '触发器' }
    case 'llm':
    case 'parameter-extractor':
    case 'agent':
      return { category: 'llm', categoryLabel: 'LLM' }
    case 'if-else':
    case 'question-classifier':
      return { category: 'condition', categoryLabel: '条件分支' }
    case 'http-request':
    case 'tool':
      return { category: 'http', categoryLabel: 'HTTP' }
    case 'code':
    case 'template-transform':
      return { category: 'code', categoryLabel: '代码' }
    case 'knowledge-retrieval':
    case 'document-extractor':
      return { category: 'knowledge', categoryLabel: '知识库' }
    case 'answer':
    case 'end':
      return { category: 'output', categoryLabel: '输出' }
    case 'iteration':
    case 'loop':
      return { category: 'condition', categoryLabel: '循环迭代' }
    case 'variable-aggregator':
    case 'variable-assigner':
    case 'assigner':
      return { category: 'code', categoryLabel: '变量处理' }
    default:
      return { category: 'http', categoryLabel: rawType || '节点' }
  }
}

function extractDifySummary(
  rawType: string,
  data: Record<string, unknown>,
): {
  metaBadge?: string
  summaryLines: Array<{ prefix: string; value: string }>
} {
  const t = rawType.toLowerCase()
  const lines: Array<{ prefix: string; value: string }> = []
  let metaBadge: string | undefined

  if (t === 'start') {
    metaBadge = 'Start'
    const vars = Array.isArray(data.variables) ? data.variables : []
    const varNames = vars
      .map((v) =>
        v && typeof v === 'object'
          ? String((v as Record<string, unknown>).variable ?? '')
          : '',
      )
      .filter(Boolean)
    lines.push({
      prefix: '入参字段',
      value: varNames.length > 0 ? varNames.slice(0, 4).join(', ') : '默认会话输入',
    })
    if (vars.length > 0) {
      lines.push({ prefix: '参数数量', value: `${vars.length} 个输入变量` })
    }
  } else if (t === 'llm' || t === 'parameter-extractor' || t === 'agent') {
    const model =
      data.model && typeof data.model === 'object'
        ? (data.model as Record<string, unknown>)
        : undefined
    const modelName = model?.name ? String(model.name) : ''
    const provider = model?.provider ? String(model.provider) : ''
    metaBadge = modelName ? modelName.slice(0, 16) : 'LLM'
    lines.push({
      prefix: '模型配置',
      value: modelName || provider || '默认大模型',
    })
    const promptList = Array.isArray(data.prompt_template)
      ? data.prompt_template
      : []
    const firstPrompt = promptList.find(
      (p) => p && typeof p === 'object' && typeof (p as Record<string, unknown>).text === 'string',
    ) as Record<string, unknown> | undefined
    if (firstPrompt && typeof firstPrompt.text === 'string') {
      const snippet = firstPrompt.text.replace(/\s+/g, ' ').trim()
      lines.push({
        prefix: '提示词',
        value: snippet.slice(0, 28) || '已配置系统提示词',
      })
    } else if (provider) {
      lines.push({ prefix: '模型厂商', value: provider })
    }
  } else if (t === 'http-request') {
    const method = String(data.method ?? 'GET').toUpperCase()
    const url = typeof data.url === 'string' ? data.url : ''
    metaBadge = method
    lines.push({
      prefix: '请求目标',
      value: url ? formatRawPreview(url, 30) : `${method} 请求`,
    })
    const auth =
      data.authorization && typeof data.authorization === 'object'
        ? (data.authorization as Record<string, unknown>)
        : undefined
    const authType = auth?.type ? String(auth.type) : 'none'
    lines.push({
      prefix: '鉴权方式',
      value: authType === 'no-auth' || authType === 'none' ? '无鉴权' : authType,
    })
  } else if (t === 'tool') {
    const toolName = String(data.tool_label ?? data.tool_name ?? data.provider_name ?? '外部工具')
    metaBadge = 'Tool'
    lines.push({ prefix: '工具名称', value: toolName })
    if (data.provider_name) {
      lines.push({ prefix: '提供方', value: String(data.provider_name) })
    }
  } else if (t === 'if-else') {
    metaBadge = 'IF / ELSE'
    const cases = Array.isArray(data.cases) ? data.cases : []
    const conditions = Array.isArray(data.conditions) ? data.conditions : []
    const count = cases.length || conditions.length
    lines.push({
      prefix: '条件分支',
      value: count > 0 ? `${count} 组条件路由` : '条件判断',
    })
    const firstCase = cases[0] as Record<string, unknown> | undefined
    const firstCond = (
      Array.isArray(firstCase?.conditions) ? firstCase.conditions[0] : conditions[0]
    ) as Record<string, unknown> | undefined
    if (firstCond) {
      const op = String(firstCond.comparison_operator ?? '==')
      const val = String(firstCond.value ?? '').trim()
      lines.push({
        prefix: '首条规则',
        value: val ? `${op} ${val}` : op,
      })
    }
  } else if (t === 'question-classifier') {
    metaBadge = 'Classify'
    const classes = Array.isArray(data.classes) ? data.classes : []
    const names = classes
      .map((c) =>
        c && typeof c === 'object'
          ? String((c as Record<string, unknown>).name ?? '')
          : '',
      )
      .filter(Boolean)
    lines.push({
      prefix: '分类标签',
      value: names.length > 0 ? names.slice(0, 3).join(' / ') : '问题分类器',
    })
  } else if (t === 'code') {
    const lang = String(data.code_language ?? 'python3')
    metaBadge = lang
    lines.push({ prefix: '运行环境', value: lang })
    const outputs =
      data.outputs && typeof data.outputs === 'object'
        ? Object.keys(data.outputs as Record<string, unknown>)
        : []
    lines.push({
      prefix: '输出字段',
      value: outputs.length > 0 ? outputs.slice(0, 3).join(', ') : '自定义脚本处理',
    })
  } else if (t === 'knowledge-retrieval') {
    metaBadge = 'RAG'
    const datasetIds = Array.isArray(data.dataset_ids) ? data.dataset_ids : []
    const mode = String(data.retrieval_mode ?? 'multiple')
    lines.push({
      prefix: '检索知识库',
      value: datasetIds.length > 0 ? `${datasetIds.length} 个数据集` : '向量检索',
    })
    lines.push({ prefix: '召回模式', value: mode })
  } else if (t === 'answer' || t === 'end') {
    metaBadge = t === 'answer' ? 'Answer' : 'End'
    const outputs = Array.isArray(data.outputs) ? data.outputs : []
    const answerText = typeof data.answer === 'string' ? data.answer.trim() : ''
    if (answerText) {
      lines.push({ prefix: '回复模板', value: answerText.slice(0, 28) })
    } else if (outputs.length > 0) {
      const names = outputs
        .map((o) =>
          o && typeof o === 'object'
            ? String((o as Record<string, unknown>).variable ?? '')
            : '',
        )
        .filter(Boolean)
      lines.push({
        prefix: '输出变量',
        value: names.length > 0 ? names.slice(0, 3).join(', ') : `${outputs.length} 个输出`,
      })
    } else {
      lines.push({ prefix: '输出行为', value: '返回最终工作流结果' })
    }
  } else {
    const desc = typeof data.desc === 'string' ? data.desc.trim() : ''
    lines.push({
      prefix: '节点类型',
      value: rawType || 'custom',
    })
    if (desc) {
      lines.push({ prefix: '说明', value: desc.slice(0, 28) })
    }
  }

  if (lines.length === 0) {
    lines.push({ prefix: '节点类型', value: rawType || 'workflow-node' })
  }

  return { metaBadge, summaryLines: lines.slice(0, 2) }
}

function attachRisksToNodeSummaries(
  nodes: RawGraphNode[],
  risks: SecurityRisk[],
): void {
  const risksByNode = new Map<string, SecurityRisk[]>()
  for (const r of risks) {
    if (!risksByNode.has(r.nodeId)) risksByNode.set(r.nodeId, [])
    risksByNode.get(r.nodeId)!.push(r)
  }

  for (const node of nodes) {
    const nodeRisks = risksByNode.get(node.id)
    if (!nodeRisks || nodeRisks.length === 0) continue
    const primary = nodeRisks[0]
    const sensitiveLine = {
      prefix: primary.title.slice(0, 8),
      value: primary.rawValue ?? primary.rawPreview,
      sensitive: {
        riskId: primary.id,
        rawValue: primary.rawPreview,
        sanitizedValue: primary.sanitizedPlaceholder,
        label: primary.title,
      },
    }

    if (node.summaryLines.length >= 2) {
      node.summaryLines = [node.summaryLines[0], sensitiveLine]
    } else {
      node.summaryLines = [...node.summaryLines, sensitiveLine]
    }
  }
}

export function parseDifyWorkflow(
  fileName: string,
  rawContent: string,
): WorkflowPreset {
  let doc: unknown
  try {
    doc = loadYaml(rawContent)
  } catch (err) {
    const msg = err instanceof Error ? err.message.split('\n')[0] : '语法错误'
    throw new Error(`YAML 格式解析失败：${msg}`)
  }

  if (!doc || typeof doc !== 'object') {
    throw new Error('文件内容为空或不是有效的 YAML 对象')
  }

  const root = doc as Record<string, unknown>
  const app =
    root.app && typeof root.app === 'object'
      ? (root.app as Record<string, unknown>)
      : {}
  const workflow =
    root.workflow && typeof root.workflow === 'object'
      ? (root.workflow as Record<string, unknown>)
      : {}
  const graph =
    workflow.graph && typeof workflow.graph === 'object'
      ? (workflow.graph as Record<string, unknown>)
      : root.graph && typeof root.graph === 'object'
        ? (root.graph as Record<string, unknown>)
        : root

  const rawNodeList = Array.isArray(graph.nodes)
    ? (graph.nodes as DifyNodeRaw[])
    : null
  if (!rawNodeList || rawNodeList.length === 0) {
    throw new Error('未识别到有效的 Dify 节点结构（缺少 workflow.graph.nodes）')
  }

  // 过滤纯注释便签节点
  const validDifyNodes = rawNodeList.filter((n) => {
    if (!n || typeof n !== 'object') return false
    const t = String(n.type ?? n.data?.type ?? '').toLowerCase()
    if (t === 'custom-note' || t === 'note') return false
    return Boolean(n.id || n.data)
  })

  if (validDifyNodes.length === 0) {
    throw new Error('未识别到有效的 Dify 执行节点')
  }

  const scanInputs: ScanNodeInput[] = []
  const graphNodes: RawGraphNode[] = validDifyNodes.map((node, index) => {
    const data =
      node.data && typeof node.data === 'object' ? node.data : {}
    const id = String(node.id ?? `dify-node-${index + 1}`)
    const rawType = String(data.type ?? node.type ?? 'node')
    const { category, categoryLabel } = mapDifyNodeType(rawType)
    const title = String(data.title ?? data.name ?? `${categoryLabel} #${index + 1}`).trim()
    const { metaBadge, summaryLines } = extractDifySummary(rawType, data)

    scanInputs.push({
      id,
      label: categoryLabel,
      title,
      rawObject: node,
    })

    return {
      id,
      category,
      categoryLabel,
      title,
      metaBadge,
      summaryLines,
    }
  })

  const rawEdgeList = Array.isArray(graph.edges)
    ? (graph.edges as DifyEdgeRaw[])
    : []

  const graphEdges: RawGraphEdge[] = rawEdgeList
    .filter((e) => e && e.source && e.target)
    .map((e, idx) => {
      const handle = String(e.sourceHandle ?? '').toLowerCase()
      let label: string | undefined
      let dashed = false
      let tone: 'default' | 'alert' = 'default'
      if (handle === 'true') {
        label = 'True'
      } else if (handle === 'false') {
        label = 'False'
        dashed = true
      } else if (handle && handle !== 'source' && !handle.startsWith('handle')) {
        label = handle.length <= 12 ? handle : undefined
      }
      return {
        id: String(e.id ?? `dify-edge-${idx + 1}`),
        from: String(e.source),
        to: String(e.target),
        label,
        dashed,
        tone,
      }
    })

  // 执行安全扫描并把敏感项同步挂载到对应节点卡片上
  const risks = scanWorkflowSecurity(scanInputs, rawContent)
  attachRisksToNodeSummaries(graphNodes, risks)

  const layout = layoutWorkflowGraph(graphNodes, graphEdges)

  const fullTitle =
    typeof app.name === 'string' && app.name.trim()
      ? app.name.trim()
      : fileName.replace(/\.(ya?ml)$/i, '')
  const subtitle =
    typeof app.description === 'string' && app.description.trim()
      ? app.description.trim()
      : `本地解析自 ${fileName} · 共 ${layout.allNodes.length} 个节点、${layout.totalEdgeCount} 条连线`
  const version = root.version ? `DSL v${String(root.version)}` : 'Dify DSL'

  return {
    id: `uploaded-dify-${Date.now()}`,
    platform: 'Dify',
    shortTitle: `Dify · ${fullTitle.slice(0, 12)}`,
    fullTitle,
    subtitle,
    fileName,
    version,
    canvasWidth: layout.canvasWidth,
    canvasHeight: layout.canvasHeight,
    nodeWidth: layout.nodeWidth,
    nodeHeight: layout.nodeHeight,
    nodes: layout.nodes,
    allNodes: layout.allNodes,
    collapsedNodeCount: layout.collapsedNodeCount,
    totalEdgeCount: layout.totalEdgeCount,
    edges: layout.edges,
    risks,
    isUploaded: true,
    rawContent,
  }
}
