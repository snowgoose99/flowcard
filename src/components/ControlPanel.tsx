import React, { useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  FileDown,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
  UploadCloud,
} from 'lucide-react'
import {
  FrameAppearance,
  FramePadding,
  FrameRadius,
  SecurityRisk,
  WorkflowId,
  WorkflowPreset,
} from '../types/workflow'
import { FRAME_GRADIENT_PRESETS } from './FrameShell'

interface ControlPanelProps {
  workflows: WorkflowPreset[]
  activeWorkflow: WorkflowPreset
  onSelectWorkflow: (id: WorkflowId) => void
  sanitized: boolean
  onToggleSanitized: () => void
  onFocusRiskNode: (risk: SecurityRisk) => void
  onExportSanitized: () => void
  appearance: FrameAppearance
  onChangeAppearance: (patch: Partial<FrameAppearance>) => void
  onFileSelect: (file: File) => void
}

type PanelTab = 'security' | 'appearance'

const PADDING_OPTIONS: Array<{ value: FramePadding; label: string }> = [
  { value: 'compact', label: '紧凑' },
  { value: 'standard', label: '标准' },
  { value: 'spacious', label: '宽松' },
]

const RADIUS_OPTIONS: Array<{ value: FrameRadius; label: string }> = [
  { value: 'md', label: '常规' },
  { value: 'lg', label: '圆润' },
  { value: 'xl', label: '大圆角' },
]

export const ControlPanel: React.FC<ControlPanelProps> = ({
  workflows,
  activeWorkflow,
  onSelectWorkflow,
  sanitized,
  onToggleSanitized,
  onFocusRiskNode,
  onExportSanitized,
  appearance,
  onChangeAppearance,
  onFileSelect,
}) => {
  const [activeTab, setActiveTab] = useState<PanelTab>('security')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!isDragging) setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      onFileSelect(file)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onFileSelect(file)
      e.target.value = ''
    }
  }

  const riskCount = activeWorkflow.risks.length
  const highlightExportBtn = Boolean(activeWorkflow.isUploaded && riskCount > 0)

  return (
    <aside className="flex h-full min-h-0 w-full lg:w-[320px] lg:shrink-0 flex-col gap-3 px-4 py-4 border-r border-black/[0.06] bg-[#F5F5F7]/90">
      {/* 移动端样例切换（桌面端在顶部导航栏显示） */}
      <div className="flex md:hidden rounded-xl bg-black/[0.05] p-1">
        {workflows.map((wf) => (
          <button
            key={wf.id}
            type="button"
            onClick={() => onSelectWorkflow(wf.id)}
            className={[
              'flex-1 rounded-lg px-2 py-1.5 text-[11.5px] font-medium transition-all',
              wf.id === activeWorkflow.id
                ? 'bg-white text-[#1D1D1F] shadow-sm'
                : 'text-slate-500',
            ].join(' ')}
          >
            {wf.platform}
          </button>
        ))}
      </div>

      {/* 1. 顶部紧凑拖拽上传区（固定常驻） */}
      <section className="shrink-0 rounded-2xl border border-black/[0.06] bg-white/85 p-2.5 shadow-panel backdrop-blur-md">
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              fileInputRef.current?.click()
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={[
            'group flex cursor-pointer items-center gap-3 rounded-xl border border-dashed px-3 py-2.5 text-left transition-all duration-200',
            isDragging
              ? 'border-slate-900 bg-slate-900/[0.04] scale-[0.99]'
              : 'border-slate-300/90 bg-slate-50/50 hover:border-slate-400 hover:bg-slate-50',
          ].join(' ')}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".yml,.yaml,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm ring-1 ring-black/[0.06] transition-transform duration-200 group-hover:-translate-y-0.5">
            <UploadCloud className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[12.5px] font-medium leading-snug text-[#1D1D1F]">
              拖入或点击上传配置文件
            </p>
            <p className="mt-0.5 whitespace-nowrap text-[11px] leading-tight text-slate-400">
              支持 <span className="font-mono text-slate-500">.yml</span> /{' '}
              <span className="font-mono text-slate-500">.json</span> 离线解析
            </p>
          </div>
        </div>
      </section>

      {/* 2. 双标签页切换：安全体检 / 海报外观 */}
      <div
        role="tablist"
        aria-label="控制面板切换"
        className="grid shrink-0 grid-cols-2 rounded-xl bg-black/[0.045] p-1 ring-1 ring-inset ring-black/[0.04]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'security'}
          onClick={() => setActiveTab('security')}
          className={[
            'flex items-center justify-center gap-1.5 rounded-[9px] py-1.5 text-[12px] font-medium transition-all duration-200',
            activeTab === 'security'
              ? 'bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
              : 'text-slate-500 hover:text-slate-800',
          ].join(' ')}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>安全体检</span>
          {!sanitized && riskCount > 0 && (
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'appearance'}
          onClick={() => setActiveTab('appearance')}
          className={[
            'flex items-center justify-center gap-1.5 rounded-[9px] py-1.5 text-[12px] font-medium transition-all duration-200',
            activeTab === 'appearance'
              ? 'bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
              : 'text-slate-500 hover:text-slate-800',
          ].join(' ')}
        >
          <Palette className="h-3.5 w-3.5" />
          <span>海报外观</span>
        </button>
      </div>

      {/* 3. 标签页主体内容 */}
      {activeTab === 'security' ? (
        <section className="flex min-h-0 flex-1 flex-col rounded-2xl border border-black/[0.06] bg-white/85 p-4 shadow-panel backdrop-blur-md">
          <div className="flex shrink-0 items-center justify-between">
            <span className="text-[11.5px] font-semibold uppercase tracking-wider text-slate-400">
              体检结果
            </span>
            {riskCount === 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/15 transition-all duration-300">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                未检出风险
              </span>
            ) : sanitized ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/15 transition-all duration-300">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                已通过脱敏检查
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 ring-1 ring-inset ring-rose-600/15 transition-all duration-300">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                {riskCount} 处敏感信息暴露
              </span>
            )}
          </div>

          {/* 风险项列表：自动占满中间剩余高度，内容超出时仅列表内部滚动 */}
          {riskCount === 0 ? (
            <div className="mt-3 flex-1">
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/40 px-3 py-2.5 text-left">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-emerald-900">
                    配置干净安全
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-emerald-700/80">
                    未发现密钥、Webhook 或隐私明文
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
              {activeWorkflow.risks.map((risk) => (
                <button
                  key={risk.id}
                  type="button"
                  onClick={() => onFocusRiskNode(risk)}
                  className={[
                    'group w-full shrink-0 rounded-xl border p-2.5 text-left transition-all duration-200',
                    sanitized
                      ? 'border-emerald-200/70 bg-emerald-50/40 hover:bg-emerald-50/70'
                      : 'border-rose-200/75 bg-rose-50/40 hover:border-rose-300 hover:bg-rose-50/75',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {sanitized ? (
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                      )}
                      <span className="truncate text-[12px] font-medium text-[#1D1D1F]">
                        {risk.nodeLabel} · {risk.title}
                      </span>
                    </div>
                    <span className="hidden shrink-0 text-[10px] text-slate-400 group-hover:inline">
                      定位
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 pl-5">
                    <code
                      className={[
                        'truncate rounded-md px-1.5 py-0.5 font-mono text-[10.5px] transition-colors duration-300',
                        sanitized
                          ? 'bg-emerald-100/80 text-emerald-800'
                          : 'bg-rose-100/80 text-rose-700',
                      ].join(' ')}
                    >
                      {sanitized ? risk.sanitizedPlaceholder : risk.rawPreview}
                    </code>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* 底部固定操作区：一键脱敏预览 + 导出脱敏文件 */}
          <div className="mt-3 shrink-0 border-t border-black/[0.05] pt-3">
            {/* 一键脱敏预览开关 */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-[#F5F5F7]/80 px-2.5 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={[
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-300',
                    sanitized
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-black/[0.07]',
                  ].join(' ')}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold leading-tight text-[#1D1D1F]">
                    一键脱敏预览
                  </div>
                  <div className="mt-0.5 truncate text-[10.5px] leading-tight text-slate-500">
                    {sanitized ? '已替换为占位符' : '隐藏密钥与内网'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={sanitized}
                aria-label="一键脱敏预览"
                onClick={onToggleSanitized}
                className={[
                  'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-250 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/30',
                  sanitized ? 'bg-emerald-500' : 'bg-slate-300/90',
                ].join(' ')}
              >
                <span
                  className={[
                    'inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200',
                    sanitized ? 'translate-x-4' : 'translate-x-0',
                  ].join(' ')}
                />
              </button>
            </div>

            {/* 导出脱敏文件次级操作按钮 */}
            <button
              type="button"
              onClick={onExportSanitized}
              className={[
                'mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-medium transition-all duration-150 active:scale-[0.98]',
                highlightExportBtn
                  ? 'bg-[#1D1D1F] text-white shadow-sm hover:bg-[#2E2E32]'
                  : 'border border-black/[0.08] bg-white text-slate-700 hover:border-black/[0.14] hover:bg-slate-50',
              ].join(' ')}
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>导出脱敏文件</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-black/[0.06] bg-white/85 p-4 shadow-panel backdrop-blur-md">
          {/* 5 套高级渐变圆形色块 */}
          <div>
            <div className="mb-2 flex items-center justify-between text-[12px]">
              <span className="text-slate-600">渐变背景</span>
              <span className="font-medium text-[#1D1D1F]">
                {
                  FRAME_GRADIENT_PRESETS.find((p) => p.key === appearance.preset)
                    ?.name
                }
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {FRAME_GRADIENT_PRESETS.map((preset) => {
                const selected = appearance.preset === preset.key
                return (
                  <button
                    key={preset.key}
                    type="button"
                    title={`${preset.name} · ${preset.description}`}
                    onClick={() => onChangeAppearance({ preset: preset.key })}
                    className={[
                      'group relative flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200',
                      selected
                        ? 'ring-2 ring-[#1D1D1F] ring-offset-2 ring-offset-white scale-105'
                        : 'ring-1 ring-black/10 hover:scale-105',
                    ].join(' ')}
                    style={{ background: preset.swatch }}
                  >
                    <span className="sr-only">{preset.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 内边距分段切换 */}
          <div className="mt-4">
            <div className="mb-1.5 text-[12px] text-slate-600">画布留白</div>
            <div className="grid grid-cols-3 rounded-xl bg-black/[0.045] p-1">
              {PADDING_OPTIONS.map((opt) => {
                const active = appearance.padding === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeAppearance({ padding: opt.value })}
                    className={[
                      'rounded-lg py-1 text-[11.5px] font-medium transition-all',
                      active
                        ? 'bg-white text-[#1D1D1F] shadow-sm'
                        : 'text-slate-500 hover:text-slate-800',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 圆角档位 */}
          <div className="mt-3.5">
            <div className="mb-1.5 text-[12px] text-slate-600">外壳圆角</div>
            <div className="grid grid-cols-3 rounded-xl bg-black/[0.045] p-1">
              {RADIUS_OPTIONS.map((opt) => {
                const active = appearance.radius === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeAppearance({ radius: opt.value })}
                    className={[
                      'rounded-lg py-1 text-[11.5px] font-medium transition-all',
                      active
                        ? 'bg-white text-[#1D1D1F] shadow-sm'
                        : 'text-slate-500 hover:text-slate-800',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 开关组：窗口栏 / 底部水印 / 卡片明暗 */}
          <div className="mt-4 space-y-2.5 border-t border-black/[0.05] pt-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-slate-600">macOS 窗口栏</span>
              <button
                type="button"
                role="switch"
                aria-checked={appearance.showWindowBar}
                onClick={() =>
                  onChangeAppearance({ showWindowBar: !appearance.showWindowBar })
                }
                className={[
                  'relative inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-200',
                  appearance.showWindowBar ? 'bg-[#1D1D1F]' : 'bg-slate-300',
                ].join(' ')}
              >
                <span
                  className={[
                    'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200',
                    appearance.showWindowBar ? 'translate-x-4' : 'translate-x-0',
                  ].join(' ')}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[12px] text-slate-600">底部极简水印</span>
              <button
                type="button"
                role="switch"
                aria-checked={appearance.showWatermark}
                onClick={() =>
                  onChangeAppearance({ showWatermark: !appearance.showWatermark })
                }
                className={[
                  'relative inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-200',
                  appearance.showWatermark ? 'bg-[#1D1D1F]' : 'bg-slate-300',
                ].join(' ')}
              >
                <span
                  className={[
                    'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200',
                    appearance.showWatermark ? 'translate-x-4' : 'translate-x-0',
                  ].join(' ')}
                />
              </button>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[12px] text-slate-600">卡片明暗模式</span>
              <div className="inline-flex rounded-lg bg-black/[0.045] p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeAppearance({ cardTheme: 'light' })}
                  className={[
                    'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-all',
                    appearance.cardTheme === 'light'
                      ? 'bg-white text-[#1D1D1F] shadow-sm'
                      : 'text-slate-500 hover:text-slate-800',
                  ].join(' ')}
                >
                  <Sun className="h-3 w-3" />
                  浅色
                </button>
                <button
                  type="button"
                  onClick={() => onChangeAppearance({ cardTheme: 'dark' })}
                  className={[
                    'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-all',
                    appearance.cardTheme === 'dark'
                      ? 'bg-[#1D1D1F] text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800',
                  ].join(' ')}
                >
                  <Moon className="h-3 w-3" />
                  深色
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </aside>
  )
}
