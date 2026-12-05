import React from 'react'
import { RotateCw, type LucideIcon } from 'lucide-react'

export interface EmptyStateProps {
  title: string
  message: string
  icon: LucideIcon | React.ElementType
  onRetry?: () => void
  children?: React.ReactNode
  className?: string
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon: Icon,
  onRetry,
  children,
  className = '',
}) => {
  return (
    <div
      className={`min-h-[400px] w-full flex flex-col items-center justify-center p-8 bg-white dark:bg-[#171717] text-gray-500 dark:text-gray-400 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-center ${className}`}
    >
      <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 ring-1 ring-emerald-500/20">
        <Icon className="w-7 h-7" aria-hidden="true" />
      </div>

      <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-2">
        {title}
      </h3>

      <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md leading-relaxed mb-6">
        {message}
      </p>

      {children && <div className="w-full max-w-md mb-6">{children}</div>}

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
        >
          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Refresh Data</span>
        </button>
      )}
    </div>
  )
}
