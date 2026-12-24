import React from 'react'
import {
  AlertCircle,
  BookOpen,
  Code2,
  GitBranch,
  Globe,
  Layers,
  Send,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import {
  CardTheme,
  EdgeAnchor,
  NodeCategory,
  WorkflowEdge,
  WorkflowNode,
  WorkflowPreset,
} from '../types/workflow'

interface WorkflowCanvasProps {
  workflow: WorkflowPreset
  sanitized: boolean
  cardTheme: CardTheme
  highlightedNodeId: string | null
  highlightNonce: number
}

interface CategoryStyle {
  icon: React.ComponentType<{ className?: string }>
  lightBadge: string
  darkBadge: string
  lightIconBg: string
  darkIconBg: string
}

const CATEGORY_STYLES: Record<NodeCategory, CategoryStyle> = {
  trigger: {
    icon: Zap,
    lightBadge: 'bg-amber-50 text-amber-700 ring-amber-600/15',
    darkBadge: 'bg-amber-500/15 text-amber-300 ring-amber-400/20',
    lightIconBg: 'bg-amber-50 text-amber-600',
    darkIconBg: 'bg-amber-500/15 text-amber-300',
  },
  llm: {
    icon: Sparkles,
    lightBadge: 'bg-indigo-50 text-indigo-700 ring-indigo-600/15',
    darkBadge: 'bg-indigo-500/15 text-indigo-300 ring-indigo-400/20',
    lightIconBg: 'bg-indigo-50 text-indigo-600',
    darkIconBg: 'bg-indigo-500/15 text-indigo-300',
  },
  condition: {
    icon: GitBranch,
    lightBadge: 'bg-sky-50 text-sky-700 ring-sky-600/15',
    darkBadge: 'bg-sky-500/15 text-sky-300 ring-sky-400/20',
    lightIconBg: 'bg-sky-50 text-sky-600',
    darkIconBg: 'bg-sky-500/15 text-sky-300',
  },
  http: {
    icon: Globe,
    lightBadge: 'bg-violet-50 text-violet-700 ring-violet-600/15',
    darkBadge: 'bg-violet-500/15 text-violet-300 ring-violet-400/20',
    lightIconBg: 'bg-violet-50 text-violet-600',
    darkIconBg: 'bg-violet-500/15 text-violet-300',
  },
  code: {
    icon: Code2,
    lightBadge: 'bg-teal-50 text-teal-700 ring-teal-600/15',
    darkBadge: 'bg-teal-500/15 text-teal-300 ring-teal-400/20',
    lightIconBg: 'bg-teal-50 text-teal-600',
    darkIconBg: 'bg-teal-500/15 text-teal-300',
  },
  knowledge: {
    icon: BookOpen,
    lightBadge: 'bg-cyan-50 text-cyan-700 ring-cyan-600/15',
    darkBadge: 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/20',
    lightIconBg: 'bg-cyan-50 text-cyan-600',
    darkIconBg: 'bg-cyan-500/15 text-cyan-300',
  },
  output: {
    icon: Send,
    lightBadge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
    darkBadge: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/20',
    lightIconBg: 'bg-emerald-50 text-emerald-600',
    darkIconBg: 'bg-emerald-500/15 text-emerald-300',
  },
}

function getAnchorPoint(
  node: WorkflowNode,
  anchor: EdgeAnchor,
  w: number,
  h: number,
): { x: number; y: number } {
  switch (anchor) {
    case 'right':
      return { x: node.x + w, y: node.y + h / 2 }
    case 'left':
      return { x: node.x, y: node.y + h / 2 }
    case 'bottom':
      return { x: node.x + w / 2, y: node.y + h }
    case 'top':
      return { x: node.x + w / 2, y: node.y }
  }
}

function buildBezierEdge(
  edge: WorkflowEdge,
  nodeMap: Map<string, WorkflowNode>,
  w: number,
  h: number,
): { path: string; labelX: number; labelY: number } | null {
  const fromNode = nodeMap.get(edge.from)
  const toNode = nodeMap.get(edge.to)
  if (!fromNode || !toNode) return null

  const start = getAnchorPoint(fromNode, edge.fromAnchor, w, h)
  const end = getAnchorPoint(toNode, edge.toAnchor, w, h)

  const dx = end.x - start.x
  const dy = end.y - start.y

  let c1x = start.x
  let c1y = start.y
  let c2x = end.x
  let c2y = end.y

  if (edge.fromAnchor === 'right' && edge.toAnchor === 'left') {
    const offset = Math.max(Math.abs(dx) * 0.45, 24)
    c1x = start.x + offset
    c2x = end.x - offset
  } else if (edge.fromAnchor === 'left' && edge.toAnchor === 'right') {
    const offset = Math.max(Math.abs(dx) * 0.45, 24)
    c1x = start.x - offset
    c2x = end.x + offset
  } else if (edge.fromAnchor === 'bottom' && edge.toAnchor === 'top') {
    const offset = Math.max(Math.abs(dy) * 0.55, 28)
    c1y = start.y + offset
    c2y = end.y - offset
  } else if (edge.fromAnchor === 'top' && edge.toAnchor === 'bottom') {
    const offset = Math.max(Math.abs(dy) * 0.55, 28)
    c1y = start.y - offset
    c2y = end.y + offset
  } else {
    c1x = start.x + dx * 0.5
    c2x = end.x - dx * 0.5
  }

  const path = `M ${start.x} ${start.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${end.x} ${end.y}`
  // 三次贝塞尔曲线 t=0.5 中点坐标，保证分支标签精准落在曲线上
  const labelX = 0.125 * start.x + 0.375 * c1x + 0.375 * c2x + 0.125 * end.x
  const labelY = 0.125 * start.y + 0.375 * c1y + 0.375 * c2y + 0.125 * end.y

  return { path, labelX, labelY }
}

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  workflow,
  sanitized,
  cardTheme,
  highlightedNodeId,
  highlightNonce,
}) => {
  const isDark = cardTheme === 'dark'
  const nodeMap = new Map(workflow.nodes.map((n) => [n.id, n]))
  const riskyNodeIds = new Set(workflow.risks.map((r) => r.nodeId))

  const strokeColor = isDark
    ? 'rgba(226, 232, 240, 0.72)'
    : 'rgba(100, 116, 139, 0.42)'
  const alertStrokeColor = isDark ? '#F87171' : strokeColor
  const arrowId = `flow-arrow-${workflow.id}-${cardTheme}`
  const alertArrowId = `flow-arrow-alert-${workflow.id}-${cardTheme}`

  return (
    <div className="flex flex-col">
      {/* 海报内部精简标题头 */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={[
                'inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-semibold tracking-wide',
                isDark
                  ? 'bg-white/10 text-slate-200'
                  : 'bg-slate-900/[0.06] text-slate-700',
              ].join(' ')}
            >
              {workflow.platform}
            </span>
            <span
              className={[
                'font-mono text-[11px]',
                isDark ? 'text-slate-400' : 'text-slate-400',
              ].join(' ')}
            >
              {workflow.version} · {workflow.allNodes?.length ?? workflow.nodes.length} Nodes
            </span>
          </div>
          <h1
            className={[
              'mt-1.5 text-[18px] font-semibold tracking-tight',
              isDark ? 'text-white' : 'text-[#1D1D1F]',
            ].join(' ')}
          >
            {workflow.fullTitle}
          </h1>
          <p
            className={[
              'mt-0.5 text-[12.5px]',
              isDark ? 'text-slate-300/85' : 'text-slate-500',
            ].join(' ')}
          >
            {workflow.subtitle}
          </p>
        </div>

        {/* 右上角体检状态药丸 */}
        <div className="shrink-0">
          {workflow.risks.length === 0 ? (
            <div
              className={[
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium ring-1 ring-inset transition-all duration-300',
                isDark
                  ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/25'
                  : 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
              ].join(' ')}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>安全体检通过</span>
            </div>
          ) : sanitized ? (
            <div
              className={[
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium ring-1 ring-inset transition-all duration-300',
                isDark
                  ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/25'
                  : 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
              ].join(' ')}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>已通过脱敏检查</span>
            </div>
          ) : (
            <div
              className={[
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium ring-1 ring-inset transition-all duration-300',
                isDark
                  ? 'bg-rose-500/15 text-rose-300 ring-rose-400/25'
                  : 'bg-rose-50 text-rose-700 ring-rose-600/15',
              ].join(' ')}
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>{workflow.risks.length} 处敏感信息暴露</span>
            </div>
          )}
        </div>
      </div>

      {/* 流程图核心舞台（固定坐标系，SVG 与节点精确对齐） */}
      <div
        className="relative"
        style={{
          width: `${workflow.canvasWidth}px`,
          height: `${workflow.canvasHeight}px`,
        }}
      >
        {/* SVG 贝塞尔连线层 */}
        <svg
          width={workflow.canvasWidth}
          height={workflow.canvasHeight}
          viewBox={`0 0 ${workflow.canvasWidth} ${workflow.canvasHeight}`}
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          <defs>
            <marker
              id={arrowId}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 1.5 L 8.5 5 L 1 8.5"
                fill="none"
                stroke={strokeColor}
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </marker>
            <marker
              id={alertArrowId}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 1.5 L 8.5 5 L 1 8.5"
                fill="none"
                stroke={alertStrokeColor}
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </marker>
          </defs>

          {workflow.edges.map((edge) => {
            const geom = buildBezierEdge(
              edge,
              nodeMap,
              workflow.nodeWidth,
              workflow.nodeHeight,
            )
            if (!geom) return null
            const isAlertEdge = isDark && edge.tone === 'alert'
            return (
              <g key={edge.id}>
                <path
                  d={geom.path}
                  fill="none"
                  stroke={isAlertEdge ? alertStrokeColor : strokeColor}
                  strokeWidth={isDark ? 1.85 : 1.65}
                  strokeDasharray={edge.dashed ? '4 4' : undefined}
                  markerEnd={`url(#${isAlertEdge ? alertArrowId : arrowId})`}
                />
              </g>
            )
          })}
        </svg>

        {/* 连线分支胶囊标签层 */}
        {workflow.edges.map((edge) => {
          if (!edge.label) return null
          const geom = buildBezierEdge(
            edge,
            nodeMap,
            workflow.nodeWidth,
            workflow.nodeHeight,
          )
          if (!geom) return null
          return (
            <div
              key={`${edge.id}-label`}
              style={{
                left: `${geom.labelX}px`,
                top: `${geom.labelY}px`,
              }}
              className={[
                'pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-0.5 text-[10px] font-medium tracking-tight transition-colors duration-300',
                isDark
                  ? edge.tone === 'alert'
                    ? 'bg-[#1E293B] text-[#FCA5A5] border border-[#F87171]/40 shadow-sm'
                    : 'bg-[#1E293B] text-[#E2E8F0] border border-white/[0.16] shadow-sm'
                  : 'bg-white text-slate-500 ring-1 ring-black/[0.08] shadow-sm',
              ].join(' ')}
            >
              {edge.label}
            </div>
          )
        })}

        {/* 自定义 React 节点卡片层 */}
        {workflow.nodes.map((node) => {
          const style = CATEGORY_STYLES[node.category]
          const Icon = style.icon
          const hasRisk = riskyNodeIds.has(node.id)
          const isRiskExposed = hasRisk && !sanitized
          const isHighlighted = highlightedNodeId === node.id

          return (
            <div
              key={isHighlighted ? `${node.id}-pulse-${highlightNonce}` : node.id}
              style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${workflow.nodeWidth}px`,
                height: `${workflow.nodeHeight}px`,
              }}
              className={[
                'group absolute flex flex-col overflow-hidden rounded-2xl px-3.5 py-3 transition-all duration-200 ease-out hover:-translate-y-0.5',
                isDark
                  ? 'bg-[#1E2330] ring-1 ring-inset ring-white/[0.11] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.55)] hover:ring-white/[0.2]'
                  : 'bg-white ring-1 ring-black/[0.07] shadow-card hover:shadow-card-hover hover:ring-black/[0.11]',
                isRiskExposed
                  ? isDark
                    ? 'ring-rose-400/45'
                    : 'ring-rose-300/90'
                  : '',
                isHighlighted ? 'animate-risk-pulse z-20' : 'z-10',
              ].join(' ')}
            >
              {/* 卡片顶部：图标 + 类型色块标签 + 右上角内部风险/安全微标 + 节点标题 */}
              <div className="flex items-start gap-2.5">
                <div
                  className={[
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors',
                    isDark ? style.darkIconBg : style.lightIconBg,
                  ].join(' ')}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex h-5 items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={[
                          'inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] leading-none font-medium ring-1 ring-inset',
                          isDark ? style.darkBadge : style.lightBadge,
                        ].join(' ')}
                      >
                        {node.categoryLabel}
                      </span>
                      {node.metaBadge && !hasRisk && (
                        <span
                          className={[
                            'truncate font-mono text-[10px] leading-none',
                            isDark ? 'text-slate-500' : 'text-slate-400',
                          ].join(' ')}
                        >
                          {node.metaBadge}
                        </span>
                      )}
                    </div>

                    {hasRisk && (
                      <div className="shrink-0">
                        {sanitized ? (
                          <span
                            title="敏感信息已脱敏保护"
                            className={[
                              'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold ring-1 ring-inset transition-all duration-300',
                              isDark
                                ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30'
                                : 'bg-emerald-50 text-emerald-700 ring-emerald-500/25',
                            ].join(' ')}
                          >
                            <ShieldCheck className="h-2.5 w-2.5" />
                            安全
                          </span>
                        ) : (
                          <span
                            title="检测到敏感信息明文暴露"
                            className={[
                              'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold ring-1 ring-inset animate-risk-breathe transition-all duration-300',
                              isDark
                                ? 'bg-rose-500/15 text-rose-300 ring-rose-400/35'
                                : 'bg-rose-50 text-rose-600 ring-rose-500/30',
                            ].join(' ')}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            风险
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <h2
                    className={[
                      'mt-1 truncate text-[13px] font-semibold leading-snug tracking-tight',
                      isDark ? 'text-slate-50' : 'text-[#1D1D1F]',
                    ].join(' ')}
                  >
                    {node.title}
                  </h2>
                </div>
              </div>

              {/* 卡片底部：1-2 行关键配置摘要 */}
              <div
                className={[
                  'mt-auto space-y-1.5 border-t pt-2.5',
                  isDark ? 'border-white/[0.06]' : 'border-black/[0.05]',
                ].join(' ')}
              >
                {node.summaryLines.map((line, i) => {
                  if (line.sensitive) {
                    return (
                      <div
                        key={i}
                        className="flex h-[20px] items-center justify-between gap-2 text-[11px]"
                      >
                        <span
                          className={[
                            'shrink-0 leading-none',
                            isDark ? 'text-slate-400' : 'text-slate-400',
                          ].join(' ')}
                        >
                          {line.prefix}
                        </span>
                        <span
                          className={[
                            'truncate rounded-md px-1.5 py-0.5 font-mono text-[10px] leading-none font-medium transition-all duration-300',
                            sanitized
                              ? isDark
                                ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/25'
                                : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                              : isDark
                                ? 'bg-rose-500/20 text-rose-300 ring-1 ring-inset ring-rose-400/35'
                                : 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-500/25',
                          ].join(' ')}
                        >
                          {sanitized
                            ? line.sensitive.sanitizedValue
                            : line.sensitive.rawValue}
                        </span>
                      </div>
                    )
                  }

                  return (
                    <div
                      key={i}
                      className="flex h-[20px] items-center justify-between gap-2 text-[11px]"
                    >
                      <span
                        className={[
                          'shrink-0 leading-none',
                          isDark ? 'text-slate-400' : 'text-slate-400',
                        ].join(' ')}
                      >
                        {line.prefix}
                      </span>
                      <span
                        className={[
                          'truncate font-mono text-[10.5px] leading-none',
                          isDark ? 'text-slate-200' : 'text-slate-600',
                        ].join(' ')}
                      >
                        {line.value}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* 超过 12 个节点时的温和折叠提示徽章 */}
      {workflow.collapsedNodeCount !== undefined &&
        workflow.collapsedNodeCount > 0 && (
          <div className="mt-4 flex justify-center">
            <span
              className={[
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium ring-1 ring-inset',
                isDark
                  ? 'bg-white/[0.06] text-slate-300 ring-white/[0.1]'
                  : 'bg-slate-900/[0.04] text-slate-500 ring-black/[0.06]',
              ].join(' ')}
            >
              <Layers className="h-3 w-3 opacity-75" />
              +{workflow.collapsedNodeCount} 个次要节点已折叠，完整清单见文档
            </span>
          </div>
        )}
    </div>
  )
}
