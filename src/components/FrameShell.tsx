import React, { forwardRef } from 'react'
import {
  CardTheme,
  FramePadding,
  FrameRadius,
  GradientPresetKey,
} from '../types/workflow'

export interface GradientPresetMeta {
  key: GradientPresetKey
  name: string
  description: string
  /** 外壳主背景渐变 */
  background: string
  /** 控制面板圆点色块预览 */
  swatch: string
  /** 是否为深色背景（用于自动适配水印文字颜色与高光边框） */
  isDarkBg: boolean
}

export const FRAME_GRADIENT_PRESETS: GradientPresetMeta[] = [
  {
    key: 'mist',
    name: '晨雾银灰',
    description: '极简白灰微渐变',
    background:
      'radial-gradient(120% 100% at 10% 0%, #FFFFFF 0%, #F2F4F7 52%, #E4E8EE 100%)',
    swatch: 'linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 100%)',
    isDarkBg: false,
  },
  {
    key: 'aurora',
    name: '极光冷蓝',
    description: '克制的冰蓝到浅靛',
    background:
      'radial-gradient(115% 110% at 12% 8%, #EEF6FF 0%, #DAE8FF 48%, #C9D8FD 100%)',
    swatch: 'linear-gradient(135deg, #E8F2FF 0%, #B8CEFF 100%)',
    isDarkBg: false,
  },
  {
    key: 'sunset',
    name: '落日暖杏',
    description: '柔和的珊瑚橘到暖粉',
    background:
      'radial-gradient(120% 110% at 15% 10%, #FFF3EC 0%, #FDE2D5 50%, #F6D2DC 100%)',
    swatch: 'linear-gradient(135deg, #FFE8DA 0%, #F3C3D2 100%)',
    isDarkBg: false,
  },
  {
    key: 'celadon',
    name: '青瓷薄荷',
    description: '低饱和鼠尾草绿到浅青',
    background:
      'radial-gradient(120% 110% at 10% 8%, #EFF8F4 0%, #DCEEE6 50%, #C8E3DC 100%)',
    swatch: 'linear-gradient(135deg, #E6F5EE 0%, #B7DDD4 100%)',
    isDarkBg: false,
  },
  {
    key: 'graphite',
    name: '深空石墨',
    description: '高级深灰到微蓝暗黑',
    background:
      'radial-gradient(120% 120% at 15% 5%, #2B313F 0%, #191D26 52%, #0F1219 100%)',
    swatch: 'linear-gradient(135deg, #3A4254 0%, #11141C 100%)',
    isDarkBg: true,
  },
]

export const FRAME_GRADIENT_MAP: Record<GradientPresetKey, GradientPresetMeta> =
  FRAME_GRADIENT_PRESETS.reduce(
    (acc, item) => {
      acc[item.key] = item
      return acc
    },
    {} as Record<GradientPresetKey, GradientPresetMeta>,
  )

export interface FrameShellProps {
  /** 5 套内置高级渐变色板 */
  preset?: GradientPresetKey
  /** 内边距档位：紧凑 / 标准 / 宽松 */
  padding?: FramePadding
  /** 外壳圆角大小 */
  radius?: FrameRadius
  /** 是否显示 macOS 顶部三圆点窗口栏 */
  showWindowBar?: boolean
  /** 窗口栏居中标题 */
  windowTitle?: string
  /** 窗口栏右侧可选状态徽章 */
  windowRightSlot?: React.ReactNode
  /** 底部极简水印开关 */
  showWatermark?: boolean
  /** 底部水印自定义文案 */
  watermarkText?: string
  /** 内部窗口卡片明暗模式 */
  cardTheme?: CardTheme
  /** 额外容器类名 */
  className?: string
  children: React.ReactNode
}

const PADDING_CLASS_MAP: Record<FramePadding, string> = {
  compact: 'p-5 sm:p-6',
  standard: 'p-8 sm:p-10',
  spacious: 'p-11 sm:p-14',
}

const OUTER_RADIUS_CLASS_MAP: Record<FrameRadius, string> = {
  md: 'rounded-2xl',
  lg: 'rounded-[24px]',
  xl: 'rounded-[32px]',
}

const INNER_RADIUS_CLASS_MAP: Record<FrameRadius, string> = {
  md: 'rounded-xl',
  lg: 'rounded-2xl',
  xl: 'rounded-[20px]',
}

/**
 * FrameShell — 高度解耦的渐变海报外壳组件
 * 支持独立复用，配合 forwardRef 可直接用于 html-to-image 导出高清海报。
 */
export const FrameShell = forwardRef<HTMLDivElement, FrameShellProps>(
  function FrameShell(
    {
      preset = 'mist',
      padding = 'standard',
      radius = 'lg',
      showWindowBar = true,
      windowTitle,
      windowRightSlot,
      showWatermark = true,
      watermarkText = 'Made with FlowCard · Local First',
      cardTheme = 'light',
      className = '',
      children,
    },
    ref,
  ) {
    const gradientMeta = FRAME_GRADIENT_MAP[preset] ?? FRAME_GRADIENT_PRESETS[0]
    const isDarkCard = cardTheme === 'dark'

    return (
      <div
        ref={ref}
        style={{ background: gradientMeta.background }}
        className={[
          'relative inline-flex flex-col transition-all duration-300 ease-out shadow-poster select-none',
          PADDING_CLASS_MAP[padding],
          OUTER_RADIUS_CLASS_MAP[radius],
          gradientMeta.isDarkBg
            ? 'ring-1 ring-inset ring-white/10'
            : 'ring-1 ring-inset ring-black/[0.06]',
          className,
        ].join(' ')}
      >
        {/* 内部细腻光泽层 */}
        <div
          aria-hidden="true"
          className={[
            'pointer-events-none absolute inset-0',
            OUTER_RADIUS_CLASS_MAP[radius],
            gradientMeta.isDarkBg
              ? 'bg-gradient-to-b from-white/[0.06] via-transparent to-black/20'
              : 'bg-gradient-to-b from-white/40 via-transparent to-black/[0.02]',
          ].join(' ')}
        />

        {/* 内部窗口主体 */}
        <div
          className={[
            'relative z-10 overflow-hidden transition-colors duration-300',
            INNER_RADIUS_CLASS_MAP[radius],
            isDarkCard
              ? 'bg-[#14171F]/95 text-slate-100 ring-1 ring-inset ring-white/10 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.55)]'
              : 'bg-white/95 text-[#1D1D1F] ring-1 ring-black/[0.07] shadow-[0_18px_46px_-14px_rgba(15,23,42,0.14)] backdrop-blur-md',
          ].join(' ')}
        >
          {/* macOS 顶部三圆点窗口栏 */}
          {showWindowBar && (
            <div
              className={[
                'flex h-11 items-center justify-between px-4 border-b transition-colors duration-300',
                isDarkCard
                  ? 'border-white/[0.07] bg-white/[0.02]'
                  : 'border-black/[0.05] bg-slate-50/60',
              ].join(' ')}
            >
              {/* 左：红黄绿交通灯 */}
              <div className="flex items-center gap-2 w-24">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56] ring-1 ring-black/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E] ring-1 ring-black/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F] ring-1 ring-black/10" />
              </div>

              {/* 中：窗口标题 */}
              <div
                className={[
                  'truncate text-[12px] font-medium tracking-tight',
                  isDarkCard ? 'text-slate-300' : 'text-slate-500',
                ].join(' ')}
              >
                {windowTitle ?? 'FlowCard'}
              </div>

              {/* 右：状态插槽 */}
              <div className="flex items-center justify-end w-24">
                {windowRightSlot}
              </div>
            </div>
          )}

          {/* 内容画布区 */}
          <div className="p-6 sm:p-7">{children}</div>
        </div>

        {/* 底部极简水印 */}
        {showWatermark && (
          <div className="relative z-10 mt-4 flex items-center justify-between px-1">
            <span
              className={[
                'text-[11px] font-medium tracking-wide transition-colors duration-300',
                gradientMeta.isDarkBg ? 'text-white/45' : 'text-slate-600/65',
              ].join(' ')}
            >
              {watermarkText}
            </span>
            <span
              className={[
                'font-mono text-[10px] tracking-wider uppercase transition-colors duration-300',
                gradientMeta.isDarkBg ? 'text-white/35' : 'text-slate-500/55',
              ].join(' ')}
            >
              flowcard.local
            </span>
          </div>
        )}
      </div>
    )
  },
)
