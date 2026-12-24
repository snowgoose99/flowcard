import {
  EdgeAnchor,
  WorkflowEdge,
  WorkflowNode,
} from '../types/workflow'

export interface RawGraphNode extends Omit<WorkflowNode, 'x' | 'y'> {}

export interface RawGraphEdge {
  id: string
  from: string
  to: string
  label?: string
  dashed?: boolean
  tone?: 'default' | 'alert'
}

export interface LayoutResult {
  nodes: WorkflowNode[]
  allNodes: WorkflowNode[]
  edges: WorkflowEdge[]
  canvasWidth: number
  canvasHeight: number
  nodeWidth: number
  nodeHeight: number
  collapsedNodeCount: number
  totalEdgeCount: number
}

export const MAX_VISIBLE_NODES = 12
const NODE_WIDTH = 248
const NODE_HEIGHT = 144
const GAP_X = 68
const GAP_Y = 72
const PAD_Y = 8

/**
 * 基于 BFS 拓扑序将节点分层，同时防止有环图死循环
 */
function computeTopologicalOrder(
  rawNodes: RawGraphNode[],
  rawEdges: RawGraphEdge[],
): { ordered: RawGraphNode[]; layerMap: Map<string, number> } {
  const nodeMap = new Map(rawNodes.map((n) => [n.id, n]))
  const adj = new Map<string, string[]>()
  const inDegree = new Map<string, number>()

  for (const n of rawNodes) {
    adj.set(n.id, [])
    inDegree.set(n.id, 0)
  }

  for (const e of rawEdges) {
    if (!nodeMap.has(e.from) || !nodeMap.has(e.to) || e.from === e.to) continue
    adj.get(e.from)!.push(e.to)
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1)
  }

  // 触发器节点优先作为队列起点，其次是其他入度为 0 的节点
  const zeroIn = rawNodes.filter((n) => (inDegree.get(n.id) ?? 0) === 0)
  zeroIn.sort((a, b) => {
    const aTrig = a.category === 'trigger' ? 0 : 1
    const bTrig = b.category === 'trigger' ? 0 : 1
    return aTrig - bTrig
  })

  const visited = new Set<string>()
  const layerMap = new Map<string, number>()
  const ordered: RawGraphNode[] = []

  const bfsFrom = (startNode: RawGraphNode, startLayer: number) => {
    const queue: Array<{ id: string; layer: number }> = [
      { id: startNode.id, layer: startLayer },
    ]
    visited.add(startNode.id)
    layerMap.set(startNode.id, startLayer)

    while (queue.length > 0) {
      const current = queue.shift()!
      const node = nodeMap.get(current.id)
      if (node) ordered.push(node)

      const neighbors = adj.get(current.id) ?? []
      for (const nextId of neighbors) {
        if (!visited.has(nextId)) {
          visited.add(nextId)
          layerMap.set(nextId, current.layer + 1)
          queue.push({ id: nextId, layer: current.layer + 1 })
        }
      }
    }
  }

  for (const root of zeroIn) {
    if (!visited.has(root.id)) {
      bfsFrom(root, 0)
    }
  }

  // 处理孤立环路或未访问节点
  for (const n of rawNodes) {
    if (!visited.has(n.id)) {
      const maxLayer =
        layerMap.size > 0 ? Math.max(...Array.from(layerMap.values())) : 0
      bfsFrom(n, ordered.length === 0 ? 0 : maxLayer)
    }
  }

  return { ordered, layerMap }
}

/**
 * 根据起止节点的实际坐标，智能选择最顺畅的起止锚点
 */
function resolveEdgeAnchors(
  fromNode: WorkflowNode,
  toNode: WorkflowNode,
): { fromAnchor: EdgeAnchor; toAnchor: EdgeAnchor } {
  const sameRow = Math.abs(fromNode.y - toNode.y) < NODE_HEIGHT * 0.45
  if (sameRow) {
    return toNode.x >= fromNode.x
      ? { fromAnchor: 'right', toAnchor: 'left' }
      : { fromAnchor: 'left', toAnchor: 'right' }
  }

  // 若目标在右侧且纵向偏移不大，优先横向连接（分层 DAG 常见）
  const dx = toNode.x - fromNode.x
  const dy = toNode.y - fromNode.y
  if (dx >= NODE_WIDTH * 0.65 && Math.abs(dy) <= NODE_HEIGHT + GAP_Y * 1.1) {
    return { fromAnchor: 'right', toAnchor: 'left' }
  }

  if (dy > 0) {
    return { fromAnchor: 'bottom', toAnchor: 'top' }
  }
  return { fromAnchor: 'top', toAnchor: 'bottom' }
}

/**
 * 动态自动排版引擎：适配 1~15+ 任意节点数，超 12 节点自动折叠次要节点
 */
export function layoutWorkflowGraph(
  rawNodes: RawGraphNode[],
  rawEdges: RawGraphEdge[],
): LayoutResult {
  if (rawNodes.length === 0) {
    return {
      nodes: [],
      allNodes: [],
      edges: [],
      canvasWidth: 600,
      canvasHeight: 200,
      nodeWidth: NODE_WIDTH,
      nodeHeight: NODE_HEIGHT,
      collapsedNodeCount: 0,
      totalEdgeCount: 0,
    }
  }

  const { ordered, layerMap } = computeTopologicalOrder(rawNodes, rawEdges)
  const visibleRawNodes = ordered.slice(0, MAX_VISIBLE_NODES)
  const collapsedNodeCount = Math.max(0, ordered.length - MAX_VISIBLE_NODES)
  const visibleIds = new Set(visibleRawNodes.map((n) => n.id))

  // 统计可见节点的分层情况
  const layers = new Map<number, RawGraphNode[]>()
  for (const n of visibleRawNodes) {
    const l = layerMap.get(n.id) ?? 0
    if (!layers.has(l)) layers.set(l, [])
    layers.get(l)!.push(n)
  }

  const sortedLayerKeys = Array.from(layers.keys()).sort((a, b) => a - b)
  const layerCount = sortedLayerKeys.length
  const maxPerLayer = Math.max(
    ...sortedLayerKeys.map((k) => layers.get(k)!.length),
  )

  const positionedNodes: WorkflowNode[] = []

  // 策略 A：清晰的中小型分层图（<= 3 列、每列 <= 3 行，且节点 <= 7）-> 按拓扑层横向排布
  if (layerCount >= 2 && layerCount <= 3 && maxPerLayer <= 3 && visibleRawNodes.length <= 7) {
    const totalHeight =
      maxPerLayer * NODE_HEIGHT + (maxPerLayer - 1) * GAP_Y

    sortedLayerKeys.forEach((layerKey, colIdx) => {
      const colNodes = layers.get(layerKey)!
      const colHeight =
        colNodes.length * NODE_HEIGHT + (colNodes.length - 1) * GAP_Y
      const startY = PAD_Y + Math.round((totalHeight - colHeight) / 2)

      colNodes.forEach((n, rowIdx) => {
        positionedNodes.push({
          ...n,
          x: colIdx * (NODE_WIDTH + GAP_X),
          y: startY + rowIdx * (NODE_HEIGHT + GAP_Y),
        })
      })
    })
  } else {
    // 策略 B：通用蛇形网格排布（每行最多 3 列，最多 4 行，适配任意 1~12 节点）
    const cols =
      visibleRawNodes.length === 1
        ? 1
        : visibleRawNodes.length === 2 || visibleRawNodes.length === 4
          ? 2
          : 3

    visibleRawNodes.forEach((n, idx) => {
      const row = Math.floor(idx / cols)
      const colInRow = idx % cols
      // 偶数行从左到右，奇数行从右到左（蛇形连线最短且不交叉）
      const isReverseRow = row % 2 === 1
      const rowItemCount = Math.min(
        cols,
        visibleRawNodes.length - row * cols,
      )
      const actualCol = isReverseRow
        ? cols - 1 - colInRow
        : colInRow

      // 若最后一行是奇数行且未满，为了视觉重心稳定，仍然贴右对齐承接上一行末尾
      const x =
        rowItemCount < cols && !isReverseRow
          ? actualCol * (NODE_WIDTH + GAP_X)
          : actualCol * (NODE_WIDTH + GAP_X)
      const y = PAD_Y + row * (NODE_HEIGHT + GAP_Y)

      positionedNodes.push({
        ...n,
        x,
        y,
      })
    })
  }

  // 归一化左上角（防止某些奇数行偏移产生负坐标或左边留白）
  const minX = Math.min(...positionedNodes.map((n) => n.x))
  if (minX > 0) {
    for (const n of positionedNodes) {
      n.x -= minX
    }
  }

  const maxX = Math.max(...positionedNodes.map((n) => n.x))
  const maxY = Math.max(...positionedNodes.map((n) => n.y))
  const canvasWidth = maxX + NODE_WIDTH
  const canvasHeight = maxY + NODE_HEIGHT + PAD_Y

  const positionedMap = new Map(positionedNodes.map((n) => [n.id, n]))

  // 去重并生成最终边列表
  const edgeSeen = new Set<string>()
  const finalEdges: WorkflowEdge[] = []
  for (const edge of rawEdges) {
    if (!visibleIds.has(edge.from) || !visibleIds.has(edge.to)) continue
    if (edge.from === edge.to) continue
    const dedupeKey = `${edge.from}->${edge.to}::${edge.label ?? ''}`
    if (edgeSeen.has(dedupeKey)) continue
    edgeSeen.add(dedupeKey)

    const fromNode = positionedMap.get(edge.from)!
    const toNode = positionedMap.get(edge.to)!
    const { fromAnchor, toAnchor } = resolveEdgeAnchors(fromNode, toNode)

    finalEdges.push({
      id: edge.id,
      from: edge.from,
      to: edge.to,
      fromAnchor,
      toAnchor,
      label: edge.label,
      dashed: edge.dashed,
      tone: edge.tone,
    })
  }

  // 保留完整节点清单供 Markdown 交接文档使用
  const allNodes: WorkflowNode[] = ordered.map((n) => {
    const pos = positionedMap.get(n.id)
    return {
      ...n,
      x: pos?.x ?? 0,
      y: pos?.y ?? 0,
    }
  })

  return {
    nodes: positionedNodes,
    allNodes,
    edges: finalEdges,
    canvasWidth,
    canvasHeight,
    nodeWidth: NODE_WIDTH,
    nodeHeight: NODE_HEIGHT,
    collapsedNodeCount,
    totalEdgeCount: rawEdges.filter(
      (e) =>
        ordered.some((n) => n.id === e.from) &&
        ordered.some((n) => n.id === e.to),
    ).length,
  }
}
