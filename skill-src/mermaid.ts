import { AnalyzedEdge, AnalyzedNode } from './types'
import { redactText } from './safety'

const MERMAID_DIRECTIVE_RE =
  /%%\{[\s\S]*?\}%%|^\s*(?:click|style|classDef|class|linkStyle|subgraph|end|direction|accTitle|accDescr)\b/gim

/**
 * 清理并安全转义 Mermaid 标签：
 * 1. 先执行敏感信息脱敏
 * 2. 剥离可能注入额外 Mermaid 指令的片段
 * 3. 转义引号、括号、管道符、尖括号及换行符，确保标准 Mermaid 渲染器可安全解析
 */
export function sanitizeMermaidLabel(
  raw: string,
  knownSecrets: Iterable<string> = [],
  maxLength = 60,
): string {
  let text = redactText(raw ?? '', knownSecrets)
  // 替换换行和制表符为空格，防止通过换行注入新的 Mermaid 语句
  text = text.replace(/[\r\n\t]+/g, ' ').trim()
  // 中和 Mermaid 指令关键字或 init 块
  text = text.replace(MERMAID_DIRECTIVE_RE, (m) => `(${m.replace(/[%{}\s]+/g, ' ').trim()})`)
  // 移除或替换会破坏 Mermaid 节点/边语法的字符
  text = text
    .replace(/\\/g, '/')
    .replace(/"/g, "'")
    .replace(/`/g, "'")
    .replace(/\|/g, '/')
    .replace(/;/g, ',')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/#/g, 'No.')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/\{/g, '(')
    .replace(/\}/g, ')')
    .replace(/\s+/g, ' ')
    .trim()

  if (!text) return 'Unnamed'
  if (text.length > maxLength) {
    return `${text.slice(0, maxLength - 3)}...`
  }
  return text
}

/**
 * 根据节点类型输出区分形状的 Mermaid 节点定义
 */
function formatNodeShape(node: AnalyzedNode, safeLabel: string): string {
  const id = node.mermaidId
  const typeTag = sanitizeMermaidLabel(node.categoryLabel, [], 20)
  const combined = `${safeLabel}<br/>(${typeTag})`

  if (node.isLoop) {
    return `  ${id}{{"${combined}"}}`
  }
  switch (node.category) {
    case 'trigger':
      return `  ${id}(["${combined}"])`
    case 'condition':
      return `  ${id}{"${combined}"}`
    case 'llm':
      return `  ${id}[["${combined}"]]`
    case 'knowledge':
      return `  ${id}[("${combined}")]`
    case 'code':
      return `  ${id}{{"${combined}"}}`
    case 'output':
      return `  ${id}("${combined}")`
    case 'http':
    default:
      return `  ${id}["${combined}"]`
  }
}

/**
 * 生成标准 Mermaid flowchart TD 架构图
 */
export function generateMermaidDiagram(
  nodes: AnalyzedNode[],
  edges: AnalyzedEdge[],
  knownSecrets: Iterable<string> = [],
): string {
  const lines: string[] = ['flowchart TD']
  const nodeIdToMermaid = new Map<string, string>()

  for (const node of nodes) {
    nodeIdToMermaid.set(node.id, node.mermaidId)
    const safeTitle = sanitizeMermaidLabel(node.title, knownSecrets, 48)
    lines.push(formatNodeShape(node, safeTitle))
  }

  if (edges.length > 0) {
    lines.push('')
  }

  for (const edge of edges) {
    const fromId = nodeIdToMermaid.get(edge.from)
    const toId = nodeIdToMermaid.get(edge.to)
    if (!fromId || !toId) continue

    const arrow = edge.isBackEdge ? '-.->' : '-->'
    if (edge.label && edge.label.trim()) {
      const safeEdgeLabel = sanitizeMermaidLabel(edge.label, knownSecrets, 28)
      lines.push(`  ${fromId} ${arrow}|"${safeEdgeLabel}"| ${toId}`)
    } else {
      lines.push(`  ${fromId} ${arrow} ${toId}`)
    }
  }

  return `${lines.join('\n')}\n`
}
