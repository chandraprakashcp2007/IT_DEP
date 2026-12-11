import type { HTMLAttributes, ReactNode } from 'react'

export function Panel({ children, className = '', tone = 'glass', ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode; tone?: 'glass' | 'smoke' }) {
  return (
    <div className={`edge-glow rounded-[22px] ${tone} ${className}`} {...rest}>
      {children}
    </div>
  )
}

export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`hud-label ${className}`}>{children}</div>
}

export function Divider({ className = '' }: { className?: string }) {
  return <div className={`h-px w-full bg-[linear-gradient(90deg,transparent,rgba(180,236,255,0.25),transparent)] ${className}`} />
}
