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

interface N8nNodeRaw {
  id?: string
  name?: string
  type?: string
  parameters?: Record<string, unknown>
  credentials?: Record<string, unknown>
}

interface N8nConnectionTarget {
  node?: string
  type?: string
  index?: number
}

function getShortNodeType(fullType: string): string {
  const parts = fullType.split('.')
  return parts[parts.length - 1] || fullType
}

function mapN8nNodeType(fullType: string): {
  category: NodeCategory
  categoryLabel: string
} {
  const short = getShortNodeType(fullType).toLowerCase()

  if (
    short.includes('trigger') ||
    short === 'webhook' ||
    short === 'cron' ||
    short === 'start' ||
    short.includes('poller')
  ) {
    return { category: 'trigger', categoryLabel: '触发器' }
  }
  if (
    short.includes('openai') ||
    short.includes('lmchat') ||
    short.includes('llm') ||
    short.includes('anthropic') ||
    short.includes('gemini') ||
    short.includes('ollama') ||
    short.includes('agent') ||
    short.includes('chain')
  ) {
    return { category: 'llm', categoryLabel: 'LLM' }
  }
  if (
    short === 'if' ||
    short === 'switch' ||
    short === 'filter' ||
    short === 'merge' ||
    short.includes('splitinbatches')
  ) {
    return { category: 'condition', categoryLabel: '条件分支' }
  }
  if (
    short === 'code' ||
    short === 'function' ||
    short === 'functionitem' ||
    short === 'executecommand'
  ) {
    return { category: 'code', categoryLabel: '代码' }
  }
  if (
    short.includes('vectorstore') ||
    short.includes('retriever') ||
    short.includes('embeddings') ||
    short.includes('document')
  ) {
    return { category: 'knowledge', categoryLabel: '知识库' }
  }
  if (
    short === 'respondtowebhook' ||
    short === 'noop' ||
    short === 'set' ||
    short.includes('output')
  ) {
    return { category: 'output', categoryLabel: '输出' }
  }
  if (
    short.includes('httprequest') ||
    short.includes('slack') ||
    short.includes('feishu') ||
    short.includes('lark') ||
    short.includes('dingtalk') ||
    short.includes('discord') ||
    short.includes('telegram') ||
    short.includes('email') ||
    short.includes('gmail') ||
    short.includes('notion') ||
    short.includes('postgres') ||
    short.includes('mysql')
  ) {
    return { category: 'http', categoryLabel: 'HTTP' }
  }

  return { category: 'http', categoryLabel: '动作节点' }
}

function extractN8nSummary(
  fullType: string,
  params: Record<string, unknown>,
): {
  metaBadge?: string
  summaryLines: Array<{ prefix: string; value: string }>
} {
  const short = getShortNodeType(fullType)
  const lower = short.toLowerCase()
  const lines: Array<{ prefix: string; value: string }> = []
  let metaBadge: string | undefined = short.slice(0, 14)

  if (lower === 'webhook') {
    const method = String(params.httpMethod ?? 'POST').toUpperCase()
    const path = typeof params.path === 'string' ? params.path : ''
    metaBadge = method
    lines.push({
      prefix: '监听路径',
      value: path ? `/${path.replace(/^\//, '')}` : '/webhook',
    })
    if (params.responseMode) {
      lines.push({ prefix: '响应模式', value: String(params.responseMode) })
    }
  } else if (lower.includes('scheduletrigger') || lower === 'cron') {
    metaBadge = 'Cron'
    const rule = params.rule as Record<string, unknown> | undefined
    const interval = Array.isArray(rule?.interval) ? rule.interval[0] : undefined
    const expr =
      interval && typeof interval === 'object'
        ? String(
            (interval as Record<string, unknown>).expression ??
              (interval as Record<string, unknown>).field ??
              '定时执行',
          )
        : '定时调度'
    lines.push({ prefix: '调度策略', value: expr })
  } else if (lower.includes('httprequest')) {
    const method = String(
      params.method ?? params.requestMethod ?? 'GET',
    ).toUpperCase()
    const url = typeof params.url === 'string' ? params.url : ''
    metaBadge = method
    lines.push({
      prefix: '请求目标',
      value: url ? formatRawPreview(url, 30) : `${method} 请求`,
    })
    if (params.authentication && params.authentication !== 'none') {
      lines.push({ prefix: '鉴权类型', value: String(params.authentication) })
    }
  } else if (
    lower.includes('openai') ||
    lower.includes('lmchat') ||
    lower.includes('anthropic') ||
    lower.includes('gemini') ||
    lower.includes('agent')
  ) {
    const rawModel = params.model ?? params.modelId
    const modelName =
      typeof rawModel === 'string'
        ? rawModel
        : rawModel && typeof rawModel === 'object'
          ? String((rawModel as Record<string, unknown>).value ?? '')
          : ''
    metaBadge = modelName ? modelName.slice(0, 16) : 'LLM'
    lines.push({
      prefix: '模型引擎',
      value: modelName || short,
    })
    if (params.operation) {
      lines.push({ prefix: '执行动作', value: String(params.operation) })
    }
  } else if (lower === 'if' || lower === 'switch') {
    metaBadge = lower === 'if' ? 'IF' : 'Switch'
    lines.push({
      prefix: '路由类型',
      value: lower === 'if' ? 'True / False 双分支' : '多路条件分流',
    })
  } else if (lower === 'code' || lower.startsWith('function')) {
    const lang = String(params.language ?? 'JavaScript')
    metaBadge = lang.slice(0, 10)
    lines.push({ prefix: '脚本语言', value: lang })
    const codeStr = String(params.jsCode ?? params.pythonCode ?? params.functionCode ?? '').trim()
    if (codeStr) {
      const lineCount = codeStr.split('\n').length
      lines.push({ prefix: '代码规模', value: `${lineCount} 行处理脚本` })
    }
  } else {
    if (typeof params.url === 'string' && params.url) {
      lines.push({ prefix: '目标地址', value: formatRawPreview(params.url, 30) })
    }
    if (typeof params.operation === 'string' && params.operation) {
      lines.push({ prefix: '执行操作', value: params.operation })
    }
    if (typeof params.channel === 'string' && params.channel) {
      lines.push({ prefix: '目标频道', value: params.channel })
    }
    if (lines.length === 0) {
      lines.push({ prefix: '节点类型', value: short })
    }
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

export function parseN8nWorkflow(
  fileName: string,
  rawContent: string,
): WorkflowPreset {
  let doc: unknown
  try {
    doc = JSON.parse(rawContent)
  } catch (err) {
    const msg = err instanceof Error ? err.message : '语法错误'
    throw new Error(`JSON 格式解析失败：${msg}`)
  }

  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    throw new Error('文件内容不是有效的 n8n 工作流 JSON 对象')
  }

  const root = doc as Record<string, unknown>
  const rawNodeList = Array.isArray(root.nodes)
    ? (root.nodes as N8nNodeRaw[])
    : null

  if (!rawNodeList || rawNodeList.length === 0) {
    throw new Error('未识别到有效的 Dify 或 n8n 节点结构（缺少 nodes 数组）')
  }

  // 过滤 StickyNote 注释节点
  const validNodes = rawNodeList.filter((n) => {
    if (!n || typeof n !== 'object') return false
    const t = String(n.type ?? '').toLowerCase()
    if (t.includes('stickynote')) return false
    return Boolean(n.name || n.id || n.type)
  })

  if (validNodes.length === 0) {
    throw new Error('未识别到有效的 n8n 执行节点')
  }

  const nameToId = new Map<string, string>()
  const nameToType = new Map<string, string>()
  const scanInputs: ScanNodeInput[] = []

  const graphNodes: RawGraphNode[] = validNodes.map((node, index) => {
    const id = String(node.id ?? `n8n-node-${index + 1}`)
    const title = String(node.name ?? `节点 #${index + 1}`).trim()
    const fullType = String(node.type ?? 'n8n-nodes-base.node')
    const params =
      node.parameters && typeof node.parameters === 'object'
        ? node.parameters
        : {}

    nameToId.set(title, id)
    nameToType.set(title, fullType)

    const { category, categoryLabel } = mapN8nNodeType(fullType)
    const { metaBadge, summaryLines } = extractN8nSummary(fullType, params)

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

  // 还原 n8n connections[sourceNodeName].main[branchIndex] -> 边列表
  const graphEdges: RawGraphEdge[] = []
  const connections =
    root.connections && typeof root.connections === 'object'
      ? (root.connections as Record<string, Record<string, unknown>>)
      : {}

  let edgeIdx = 0
  for (const [sourceName, portMap] of Object.entries(connections)) {
    const fromId = nameToId.get(sourceName)
    if (!fromId || !portMap || typeof portMap !== 'object') continue

    const sourceShortType = getShortNodeType(
      nameToType.get(sourceName) ?? '',
    ).toLowerCase()

    for (const [portName, branches] of Object.entries(portMap)) {
      if (!Array.isArray(branches)) continue
      branches.forEach((branchTargets, branchIndex) => {
        if (!Array.isArray(branchTargets)) return
        for (const target of branchTargets as N8nConnectionTarget[]) {
          if (!target || typeof target.node !== 'string') continue
          const toId = nameToId.get(target.node)
          if (!toId) continue

          let label: string | undefined
          let dashed = false
          if (portName === 'main' && branches.length > 1) {
            if (sourceShortType === 'if') {
              label = branchIndex === 0 ? 'True' : 'False'
              dashed = branchIndex === 1
            } else {
              label = `分支 ${branchIndex + 1}`
            }
          } else if (portName !== 'main') {
            label = portName.replace(/^ai_/, 'AI ')
            dashed = true
          }

          edgeIdx += 1
          graphEdges.push({
            id: `n8n-edge-${edgeIdx}`,
            from: fromId,
            to: toId,
            label,
            dashed,
          })
        }
      })
    }
  }

  const risks = scanWorkflowSecurity(scanInputs, rawContent)
  attachRisksToNodeSummaries(graphNodes, risks)

  const layout = layoutWorkflowGraph(graphNodes, graphEdges)

  const fullTitle =
    typeof root.name === 'string' && root.name.trim()
      ? root.name.trim()
      : fileName.replace(/\.json$/i, '')
  const subtitle = `本地解析自 ${fileName} · 共 ${layout.allNodes.length} 个节点、${layout.totalEdgeCount} 条连线`
  const meta =
    root.meta && typeof root.meta === 'object'
      ? (root.meta as Record<string, unknown>)
      : {}
  const version = meta.templateCredsSetupCompleted
    ? 'n8n Workflow'
    : 'n8n JSON'

  return {
    id: `uploaded-n8n-${Date.now()}`,
    platform: 'n8n',
    shortTitle: `n8n · ${fullTitle.slice(0, 12)}`,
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
