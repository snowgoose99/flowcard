import React, { useEffect, useState } from 'react'
import { Check, Copy, FileCode2, ShieldCheck, ShieldAlert, X } from 'lucide-react'
import { WorkflowPreset } from '../types/workflow'
import { generateWorkflowMarkdown } from '../generators/markdown'

interface DocDrawerProps {
  open: boolean
  onClose: () => void
  workflow: WorkflowPreset
  sanitized: boolean
  onCopied: () => void
}

export const DocDrawer: React.FC<DocDrawerProps> = ({
  open,
  onClose,
  workflow,
  sanitized,
  onCopied,
}) => {
  const [copied, setCopied] = useState(false)
  const markdown = generateWorkflowMarkdown(workflow, sanitized)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      onCopied()
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = markdown
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      onCopied()
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  return (
    <div
      aria-hidden={!open}
      className={[
        'fixed inset-0 z-50 transition-opacity duration-300',
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
      ].join(' ')}
    >
      {/* 半透明遮罩 */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/20 backdrop-blur-[2px]"
      />

      {/* 右侧抽屉面板 */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="工作流交接说明书"
        className={[
          'absolute right-0 top-0 flex h-full w-full max-w-[520px] flex-col border-l border-black/[0.08] bg-white/95 shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-out',
          open ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {/* 抽屉顶栏 */}
        <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <FileCode2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-[14px] font-semibold text-[#1D1D1F]">
                自动生成交接说明书
              </h2>
              <p className="truncate font-mono text-[11px] text-slate-400">
                {workflow.fileName.replace(/\.(ya?ml|json)$/i, '.md')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D1D1F] px-3 py-1.5 text-[12px] font-medium text-white shadow-sm transition-all hover:bg-[#323236] active:scale-[0.98]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>已复制</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>一键复制</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭抽屉"
              className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-black/[0.05] hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 脱敏状态提示条 */}
        <div
          className={[
            'flex items-center justify-between border-b px-5 py-2.5 text-[12px]',
            workflow.risks.length === 0 || sanitized
              ? 'border-emerald-200/60 bg-emerald-50/70 text-emerald-800'
              : 'border-rose-200/60 bg-rose-50/70 text-rose-800',
          ].join(' ')}
        >
          <div className="flex items-center gap-2">
            {workflow.risks.length === 0 || sanitized ? (
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-rose-500" />
            )}
            <span>
              {workflow.risks.length === 0
                ? '安全体检通过，当前文档不含敏感明文，可直接发给同事或写入 Wiki'
                : sanitized
                  ? '文档已同步脱敏，可直接发给同事或写入 Wiki'
                  : '当前文档包含原始敏感片段，建议先开启左侧「一键脱敏预览」'}
            </span>
          </div>
        </div>

        {/* Markdown 内容区 */}
        <div className="flex-1 overflow-y-auto p-5">
          <pre className="whitespace-pre-wrap break-words rounded-2xl border border-black/[0.06] bg-[#F8F9FB] p-4 font-mono text-[12px] leading-relaxed text-slate-700">
            {markdown}
          </pre>
        </div>
      </aside>
    </div>
  )
}
