import { NodeCategory, RiskCategory } from '../src/types/workflow'

export type SkillLanguage = 'en' | 'zh-CN'

export type SkillSeverity = 'High' | 'Medium' | 'Low' | 'Informational'

export type WorkflowPlatform = 'Dify' | 'n8n'

export interface AnalyzedNode {
  id: string
  mermaidId: string
  title: string
  rawType: string
  category: NodeCategory
  categoryLabel: string
  isEntry: boolean
  isExit: boolean
  isBranch: boolean
  isLoop: boolean
  isIsolated: boolean
  inDegree: number
  outDegree: number
  summary: string[]
  metaBadge?: string
  modelInfo?: {
    provider: string
    model: string
  }
  httpInfo?: {
    method: string
    url: string
    authType: string
  }
  codeInfo?: {
    language: string
    lineCount: number
  }
  errorHandling?: string
}

export interface AnalyzedEdge {
  id: string
  from: string
  to: string
  fromTitle: string
  toTitle: string
  label?: string
  isConditional: boolean
  isBackEdge: boolean
}

export interface SkillSecurityFinding {
  id: string
  severity: SkillSeverity
  category: RiskCategory | 'url_sensitive_param' | 'access_token' | 'secret_key' | 'prompt_injection_signal'
  nodeId: string
  nodeTitle: string
  field: string
  title: string
  description: string
  remediation: string
  redactedValue: string
  envVarName?: string
}

export interface ExternalDependency {
  service: string
  type: 'http' | 'llm' | 'tool' | 'webhook' | 'knowledge' | 'integration'
  nodeId: string
  nodeTitle: string
  target: string
}

export interface WorkflowIOVariable {
  name: string
  direction: 'input' | 'output'
  sourceNodeId: string
  sourceNodeTitle: string
  type: string
  required: string
}

export interface OptimizationSuggestion {
  id: string
  category:
    | 'unconnected'
    | 'isolated'
    | 'duplicate_config'
    | 'error_handling'
    | 'credentials'
    | 'naming'
    | 'maintainability'
    | 'complexity'
  severity: 'High' | 'Medium' | 'Low' | 'Informational'
  title: string
  detail: string
  affectedNodes: string[]
  advisory: true
}

export interface GraphTopologySummary {
  entryNodeIds: string[]
  exitNodeIds: string[]
  branchNodeIds: string[]
  loopNodeIds: string[]
  cycleEdges: Array<{ from: string; to: string }>
  isolatedNodeIds: string[]
  unconnectedNodeIds: string[]
  hasMultipleEntries: boolean
  hasMultipleExits: boolean
  hasParallelBranches: boolean
  hasCyclesOrLoops: boolean
  isLinear: boolean
  estimatedCyclomaticComplexity: number
}

export interface SkillAnalysisReport {
  schemaVersion: '1.0.0'
  tool: {
    name: 'FlowCard'
    skillName: 'flowcard'
    version: '1.0.0'
    mode: 'static-local-analysis'
  }
  language: SkillLanguage
  workflow: {
    name: string
    platform: WorkflowPlatform
    version: string
    fileName: string
    description: string
    nodeCount: number
    edgeCount: number
    nodeTypeCounts: Record<string, number>
    categoryCounts: Record<string, number>
  }
  topology: GraphTopologySummary
  nodes: AnalyzedNode[]
  edges: AnalyzedEdge[]
  inputs: WorkflowIOVariable[]
  outputs: WorkflowIOVariable[]
  externalDependencies: ExternalDependency[]
  errorHandling: {
    configuredNodes: Array<{ nodeId: string; nodeTitle: string; strategy: string }>
    hasGlobalErrorWorkflow: boolean
    summary: string
  }
  security: {
    staticAnalysisNotice: string
    totalFindings: number
    countsBySeverity: Record<SkillSeverity, number>
    findings: SkillSecurityFinding[]
    envVarRecommendations: Array<{ name: string; reason: string }>
  }
  optimizations: OptimizationSuggestion[]
  manualVerificationItems: string[]
  untrustedInputNotice: {
    executedCode: false
    evaluatedExpressions: false
    contactedUrls: false
    followedEmbeddedInstructions: false
    promptInjectionSignalsDetected: number
  }
  mermaid: string
}
