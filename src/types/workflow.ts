export type NodeCategory =
  | 'trigger'
  | 'llm'
  | 'condition'
  | 'http'
  | 'code'
  | 'knowledge'
  | 'output'

export type PresetWorkflowId = 'dify-ticket-triage' | 'n8n-competitor-watch'
export type WorkflowId = PresetWorkflowId | (string & {})

export type RiskCategory =
  | 'api_key'
  | 'webhook'
  | 'internal_url'
  | 'phone'
  | 'email'
  | 'hardcoded_secret'

export interface SensitiveSegment {
  /** 风险唯一标识 */
  riskId: string
  /** 原始敏感明文（用于卡片展示） */
  rawValue: string
  /** 脱敏后的安全占位符 */
  sanitizedValue: string
  /** 脱敏说明标签 */
  label: string
}

export interface WorkflowNode {
  id: string
  category: NodeCategory
  categoryLabel: string
  title: string
  /** 摘要行：支持纯文本或包含敏感片段的结构化行 */
  summaryLines: Array<{
    prefix: string
    value: string
    sensitive?: SensitiveSegment
  }>
  /** 画布逻辑坐标 */
  x: number
  y: number
  /** 可选元信息（如耗时/模型/协议） */
  metaBadge?: string
}

export type EdgeAnchor = 'right' | 'left' | 'bottom' | 'top'

export interface WorkflowEdge {
  id: string
  from: string
  to: string
  fromAnchor: EdgeAnchor
  toAnchor: EdgeAnchor
  label?: string
  dashed?: boolean
  tone?: 'default' | 'alert'
}

export interface SecurityRisk {
  id: string
  nodeId: string
  nodeLabel: string
  category?: RiskCategory
  severity: 'high' | 'medium'
  title: string
  detail: string
  /** 展示用预览文本（可能经过截断） */
  rawPreview: string
  /** 完整原始敏感明文（用于文件级精准脱敏替换） */
  rawValue?: string
  sanitizedPlaceholder: string
  /** 建议提取的环境变量名 */
  envVarName?: string
  suggestion: string
}

export interface WorkflowPreset {
  id: WorkflowId
  platform: 'Dify' | 'n8n'
  shortTitle: string
  fullTitle: string
  subtitle: string
  fileName: string
  version: string
  canvasWidth: number
  canvasHeight: number
  nodeWidth: number
  nodeHeight: number
  /** 海报实际渲染的核心节点（最多 12 个） */
  nodes: WorkflowNode[]
  /** 完整解析出的全部节点（供 Markdown 交接文档展示） */
  allNodes?: WorkflowNode[]
  /** 被折叠的次要节点数（超过 12 个节点时 > 0） */
  collapsedNodeCount?: number
  /** 原始连线总数 */
  totalEdgeCount?: number
  edges: WorkflowEdge[]
  risks: SecurityRisk[]
  /** 是否为用户上传的真实工作流 */
  isUploaded?: boolean
  /** 原始文件内容，用于一键导出脱敏文件 */
  rawContent?: string
}

export type GradientPresetKey = 'mist' | 'aurora' | 'sunset' | 'celadon' | 'graphite'
export type FramePadding = 'compact' | 'standard' | 'spacious'
export type FrameRadius = 'md' | 'lg' | 'xl'
export type CardTheme = 'light' | 'dark'

export interface FrameAppearance {
  preset: GradientPresetKey
  padding: FramePadding
  radius: FrameRadius
  showWindowBar: boolean
  showWatermark: boolean
  cardTheme: CardTheme
}
