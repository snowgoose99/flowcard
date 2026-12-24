import React from 'react'
import { Download, FileCode2, FileText, Loader2, Shield, X } from 'lucide-react'
import { WorkflowId, WorkflowPreset } from '../types/workflow'

interface TopNavProps {
  workflows: WorkflowPreset[]
  activeWorkflowId: WorkflowId
  uploadedWorkflow: WorkflowPreset | null
  onSelectWorkflow: (id: WorkflowId) => void
  onSelectUploaded: () => void
  onClearUploaded: () => void
  onOpenDocs: () => void
  onExportPng: () => void
  isExporting: boolean
}

export const TopNav: React.FC<TopNavProps> = ({
  workflows,
  activeWorkflowId,
  uploadedWorkflow,
  onSelectWorkflow,
  onSelectUploaded,
  onClearUploaded,
  onOpenDocs,
  onExportPng,
  isExporting,
}) => {
  const isViewingUploaded =
    uploadedWorkflow !== null && activeWorkflowId === uploadedWorkflow.id

  return (
    <header className="sticky top-0 z-30 h-14 w-full border-b border-black/[0.06] bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1680px] items-center justify-between px-5">
        {/* 左侧：简约 Logo + Local First 标签 */}
        <div className="flex items-center gap-2.5 min-w-[200px]">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1D1D1F] text-white shadow-sm">
            <Shield className="h-3.5 w-3.5 stroke-[2.2]" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-[#1D1D1F]">
            FlowCard
          </span>
          <span className="inline-flex items-center rounded-full border border-black/[0.07] bg-black/[0.03] px-2 py-0.5 text-[10.5px] font-medium tracking-wide text-slate-600">
            Local First
          </span>
        </div>

        {/* 中间：分段控制器（Segmented Control） + 当前上传文件胶囊 */}
        <div className="hidden md:flex items-center gap-2.5 min-w-0">
          <nav
            aria-label="内置演示样例切换"
            className="flex items-center rounded-xl bg-black/[0.045] p-1 ring-1 ring-inset ring-black/[0.04]"
          >
            {workflows.map((wf) => {
              const isActive = wf.id === activeWorkflowId
              return (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => onSelectWorkflow(wf.id)}
                  className={[
                    'relative flex items-center gap-2 rounded-[9px] px-3.5 py-1.5 text-[12.5px] font-medium transition-all duration-200',
                    isActive
                      ? 'bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(15,23,42,0.08),0_1px_1px_rgba(15,23,42,0.04)]'
                      : 'text-slate-500 hover:text-slate-800',
                  ].join(' ')}
                >
                  <span>{wf.shortTitle}</span>
                  <span
                    className={[
                      'rounded-full px-1.5 py-0.2 text-[10px] font-mono',
                      isActive
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-black/[0.04] text-slate-400',
                    ].join(' ')}
                  >
                    {wf.nodes.length}
                  </span>
                </button>
              )
            })}
          </nav>

          {uploadedWorkflow && (
            <div
              className={[
                'flex items-center gap-1.5 rounded-full pl-2.5 pr-1.5 py-1 text-[12px] font-medium transition-all duration-200 ring-1 ring-inset',
                isViewingUploaded
                  ? 'bg-[#1D1D1F] text-white ring-black/15 shadow-sm'
                  : 'bg-white/90 text-slate-700 ring-black/[0.08] hover:bg-white',
              ].join(' ')}
            >
              <button
                type="button"
                onClick={onSelectUploaded}
                title={`当前上传文件：${uploadedWorkflow.fileName}`}
                className="flex items-center gap-1.5 min-w-0 max-w-[180px]"
              >
                <FileCode2
                  className={[
                    'h-3.5 w-3.5 shrink-0',
                    isViewingUploaded ? 'text-emerald-400' : 'text-slate-500',
                  ].join(' ')}
                />
                <span className="truncate font-mono text-[11.5px]">
                  {uploadedWorkflow.fileName}
                </span>
              </button>
              <button
                type="button"
                onClick={onClearUploaded}
                title="关闭并切回演示样例"
                aria-label="关闭上传文件并切回演示样例"
                className={[
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors',
                  isViewingUploaded
                    ? 'text-white/70 hover:bg-white/15 hover:text-white'
                    : 'text-slate-400 hover:bg-black/[0.06] hover:text-slate-700',
                ].join(' ')}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {/* 右侧：主次操作按钮 */}
        <div className="flex items-center justify-end gap-2.5 min-w-[200px]">
          <button
            type="button"
            onClick={onOpenDocs}
            className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-150 hover:border-black/[0.14] hover:bg-slate-50/80 active:scale-[0.98]"
          >
            <FileText className="h-3.5 w-3.5 text-slate-500" />
            <span>查看文档</span>
          </button>

          <button
            type="button"
            onClick={onExportPng}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D1D1F] px-3.5 py-1.5 text-[12.5px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.16),0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-150 hover:bg-[#2E2E32] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{isExporting ? '导出中…' : '导出海报 PNG'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
