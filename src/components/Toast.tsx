import React from 'react'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

export interface ToastMessage {
  id: number
  text: string
  tone?: 'info' | 'success' | 'error'
}

interface ToastProps {
  toast: ToastMessage | null
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  const isError = toast?.tone === 'error'

  return (
    <div
      aria-live="polite"
      className={[
        'pointer-events-none fixed left-1/2 z-50 -translate-x-1/2 transition-all duration-300 ease-out',
        isError ? 'top-[70px]' : 'bottom-6',
        toast
          ? 'translate-y-0 opacity-100'
          : isError
            ? '-translate-y-2 opacity-0'
            : 'translate-y-3 opacity-0',
      ].join(' ')}
    >
      {toast && (
        <div
          className={[
            'flex max-w-[90vw] items-center gap-2 rounded-full border px-4 py-2.5 text-[12.5px] font-medium shadow-[0_12px_32px_rgba(15,23,42,0.22)] backdrop-blur-xl',
            isError
              ? 'border-rose-400/30 bg-[#2A1215]/95 text-rose-50'
              : 'border-black/[0.08] bg-[#1D1D1F]/95 text-white',
          ].join(' ')}
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : toast.tone === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-sky-300" />
          )}
          <span className="truncate">{toast.text}</span>
        </div>
      )}
    </div>
  )
}
