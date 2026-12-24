import { useCallback, useMemo, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { ShieldCheck } from 'lucide-react'
import { MOCK_WORKFLOWS } from './data/mockWorkflows'
import {
  FrameAppearance,
  SecurityRisk,
  WorkflowId,
  WorkflowPreset,
} from './types/workflow'
import { parseWorkflowFile } from './parsers'
import {
  buildSanitizedDownloadName,
  sanitizeRawContent,
} from './security/scanner'
import { TopNav } from './components/TopNav'
import { ControlPanel } from './components/ControlPanel'
import { FrameShell } from './components/FrameShell'
import { WorkflowCanvas } from './components/WorkflowCanvas'
import { DocDrawer } from './components/DocDrawer'
import { Toast, ToastMessage } from './components/Toast'

export default function App() {
  const [activeWorkflowId, setActiveWorkflowId] = useState<WorkflowId>(
    'dify-ticket-triage',
  )
  const [uploadedWorkflow, setUploadedWorkflow] =
    useState<WorkflowPreset | null>(null)
  const [sanitized, setSanitized] = useState(false)
  const [docsOpen, setDocsOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(
    null,
  )
  const [highlightNonce, setHighlightNonce] = useState(0)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const [appearance, setAppearance] = useState<FrameAppearance>({
    preset: 'aurora',
    padding: 'standard',
    radius: 'lg',
    showWindowBar: true,
    showWatermark: true,
    cardTheme: 'light',
  })

  const frameRef = useRef<HTMLDivElement>(null)
  const toastTimerRef = useRef<number | null>(null)

  const activeWorkflow = useMemo(() => {
    if (uploadedWorkflow && activeWorkflowId === uploadedWorkflow.id) {
      return uploadedWorkflow
    }
    return (
      MOCK_WORKFLOWS.find((w) => w.id === activeWorkflowId) ??
      MOCK_WORKFLOWS[0]
    )
  }, [activeWorkflowId, uploadedWorkflow])

  const showToast = useCallback(
    (text: string, tone: 'info' | 'success' | 'error' = 'info') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current)
      }
      setToast({ id: Date.now(), text, tone })
      toastTimerRef.current = window.setTimeout(
        () => {
          setToast(null)
        },
        tone === 'error' ? 4200 : 3200,
      )
    },
    [],
  )

  const handleSelectWorkflow = useCallback((id: WorkflowId) => {
    setActiveWorkflowId(id)
    setHighlightedNodeId(null)
  }, [])

  const handleSelectUploaded = useCallback(() => {
    if (!uploadedWorkflow) return
    setActiveWorkflowId(uploadedWorkflow.id)
    setHighlightedNodeId(null)
  }, [uploadedWorkflow])

  const handleClearUploaded = useCallback(() => {
    setUploadedWorkflow(null)
    setActiveWorkflowId('dify-ticket-triage')
    setHighlightedNodeId(null)
    showToast('已切回内置演示样例', 'info')
  }, [showToast])

  const handleChangeAppearance = useCallback(
    (patch: Partial<FrameAppearance>) => {
      setAppearance((prev) => {
        const next = { ...prev, ...patch }
        // 切换渐变预设时，自动联动匹配的卡片明暗模式；仍支持下方手动覆盖
        if (patch.preset && patch.cardTheme === undefined) {
          next.cardTheme = patch.preset === 'graphite' ? 'dark' : 'light'
        }
        return next
      })
    },
    [],
  )

  const handleFocusRiskNode = useCallback(
    (risk: SecurityRisk) => {
      const isVisible = activeWorkflow.nodes.some((n) => n.id === risk.nodeId)
      if (!isVisible) {
        showToast('该风险节点已折叠在画布外，请在「查看文档」中查看详情', 'info')
        return
      }
      setHighlightedNodeId(risk.nodeId)
      setHighlightNonce((n) => n + 1)
    },
    [activeWorkflow.nodes, showToast],
  )

  const handleFileSelect = useCallback(
    async (file: File) => {
      try {
        const rawText = await file.text()
        const result = parseWorkflowFile(file.name, rawText)
        if (!result.ok) {
          showToast(result.error, 'error')
          return
        }

        setUploadedWorkflow(result.workflow)
        setActiveWorkflowId(result.workflow.id)
        setHighlightedNodeId(null)
        setSanitized(false)

        const nodeTotal =
          result.workflow.allNodes?.length ?? result.workflow.nodes.length
        const riskTotal = result.workflow.risks.length
        showToast(
          riskTotal > 0
            ? `已解析 ${file.name}（${nodeTotal} 个节点，检出 ${riskTotal} 处敏感风险）`
            : `已解析 ${file.name}（${nodeTotal} 个节点，安全体检通过）`,
          'success',
        )
      } catch {
        showToast(`读取文件 ${file.name} 失败，请检查文件是否损坏`, 'error')
      }
    },
    [showToast],
  )

  const handleExportSanitized = useCallback(() => {
    const raw = activeWorkflow.rawContent
    if (!raw) {
      showToast('当前工作流缺少原始文本，无法导出脱敏文件', 'error')
      return
    }

    const format: 'yaml' | 'json' = /\.json$/i.test(activeWorkflow.fileName)
      ? 'json'
      : 'yaml'
    const sanitizedText = sanitizeRawContent(raw, activeWorkflow.risks, format)
    const downloadName = buildSanitizedDownloadName(activeWorkflow.fileName)
    const mimeType =
      format === 'json'
        ? 'application/json;charset=utf-8'
        : 'application/x-yaml;charset=utf-8'

    const blob = new Blob([sanitizedText], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = downloadName
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)

    showToast(`已导出脱敏文件 ${downloadName}`, 'success')
  }, [activeWorkflow, showToast])

  const handleExportPng = useCallback(async () => {
    if (!frameRef.current || isExporting) return
    setIsExporting(true)
    try {
      const dataUrl = await toPng(frameRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      })
      const link = document.createElement('a')
      const suffix = sanitized ? 'sanitized' : 'preview'
      const baseSlug = activeWorkflow.fileName
        .replace(/\.(ya?ml|json)$/i, '')
        .replace(/[^A-Za-z0-9_-]+/g, '-')
      link.download = `flowcard-${baseSlug || activeWorkflow.id}-${suffix}.png`
      link.href = dataUrl
      link.click()
      showToast('已导出 2x 高清海报 PNG', 'success')
    } catch {
      showToast('导出失败，请稍后重试', 'error')
    } finally {
      setIsExporting(false)
    }
  }, [activeWorkflow.fileName, activeWorkflow.id, isExporting, sanitized, showToast])

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#F5F5F7] text-[#1D1D1F]">
      {/* 顶部 56px 毛玻璃导航栏 */}
      <TopNav
        workflows={MOCK_WORKFLOWS}
        activeWorkflowId={activeWorkflow.id}
        uploadedWorkflow={uploadedWorkflow}
        onSelectWorkflow={handleSelectWorkflow}
        onSelectUploaded={handleSelectUploaded}
        onClearUploaded={handleClearUploaded}
        onOpenDocs={() => setDocsOpen(true)}
        onExportPng={handleExportPng}
        isExporting={isExporting}
      />

      {/* 主体：左控右看，单屏完成 */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* 左侧 300px 轻量控制面板 */}
        <ControlPanel
          workflows={MOCK_WORKFLOWS}
          activeWorkflow={activeWorkflow}
          onSelectWorkflow={handleSelectWorkflow}
          sanitized={sanitized}
          onToggleSanitized={() => setSanitized((v) => !v)}
          onFocusRiskNode={handleFocusRiskNode}
          onExportSanitized={handleExportSanitized}
          appearance={appearance}
          onChangeAppearance={handleChangeAppearance}
          onFileSelect={handleFileSelect}
        />

        {/* 右侧主舞台：浅灰点阵背景 + 居中海报外壳 */}
        <main className="stage-dot-grid relative flex min-w-0 flex-1 items-center justify-center overflow-auto p-6 sm:p-10">
          <div className="my-auto flex items-center justify-center">
            <FrameShell
              ref={frameRef}
              preset={appearance.preset}
              padding={appearance.padding}
              radius={appearance.radius}
              showWindowBar={appearance.showWindowBar}
              windowTitle={activeWorkflow.fileName}
              windowRightSlot={
                sanitized || activeWorkflow.risks.length === 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-600">
                    <ShieldCheck className="h-3 w-3" />
                    Safe
                  </span>
                ) : null
              }
              showWatermark={appearance.showWatermark}
              watermarkText="Made with FlowCard · Local First"
              cardTheme={appearance.cardTheme}
            >
              <WorkflowCanvas
                workflow={activeWorkflow}
                sanitized={sanitized}
                cardTheme={appearance.cardTheme}
                highlightedNodeId={highlightedNodeId}
                highlightNonce={highlightNonce}
              />
            </FrameShell>
          </div>
        </main>
      </div>

      {/* 右侧 Markdown 交接说明书抽屉 */}
      <DocDrawer
        open={docsOpen}
        onClose={() => setDocsOpen(false)}
        workflow={activeWorkflow}
        sanitized={sanitized}
        onCopied={() => showToast('Markdown 交接说明书已复制到剪贴板', 'success')}
      />

      {/* 温和 Toast 浮层 */}
      <Toast toast={toast} />
    </div>
  )
}
