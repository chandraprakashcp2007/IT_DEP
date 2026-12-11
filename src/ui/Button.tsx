import { motion, useMotionValue, useSpring } from 'framer-motion'
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { sound } from '../lib/audio'

type Variant = 'primary' | 'gold' | 'ghost' | 'quiet' | 'world'

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'> {
  variant?: Variant
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
  iconRight?: ReactNode
  magnetic?: boolean
  silent?: boolean
}

const base = 'group relative inline-flex select-none items-center justify-center gap-2.5 overflow-hidden rounded-2xl font-display font-semibold uppercase tracking-[0.16em] transition-[box-shadow,background,color,opacity] duration-300 disabled:cursor-not-allowed disabled:opacity-40 sweep'
const sizes = { sm: 'h-10 px-4 text-[11px]', md: 'h-12 px-6 text-[12px]', lg: 'h-14 px-8 text-[13px] sm:h-16 sm:px-10 sm:text-sm' }
const variants: Record<Variant, string> = {
  primary: 'text-[#03121a] bg-[linear-gradient(180deg,#e9fbff_0%,#8fe9ff_38%,#39c9f0_100%)] shadow-[0_0_0_1px_rgba(255,255,255,0.5)_inset,0_10px_40px_-8px_rgba(69,227,255,0.65),0_2px_0_rgba(255,255,255,0.6)_inset] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.7)_inset,0_14px_60px_-6px_rgba(69,227,255,0.9)]',
  gold: 'text-[#1a1204] bg-[linear-gradient(180deg,#fbeec6_0%,#e3c07a_45%,#b88d44_100%)] shadow-[0_0_0_1px_rgba(255,240,200,0.6)_inset,0_10px_40px_-10px_rgba(216,179,106,0.7)] hover:shadow-[0_0_0_1px_rgba(255,240,200,0.8)_inset,0_14px_60px_-8px_rgba(216,179,106,0.95)]',
  ghost: 'text-ice glass hover:text-white hover:border-[rgba(180,236,255,0.35)]',
  quiet: 'text-mist/80 hover:text-white bg-white/[0.03] border border-white/10 hover:bg-white/[0.07]',
  world: 'text-[#050a12] bg-[linear-gradient(180deg,#ffffff_0%,var(--world)_70%)] shadow-[0_10px_40px_-10px_var(--world)] hover:shadow-[0_14px_56px_-6px_var(--world)]',
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', size = 'md', icon, iconRight, magnetic = true, silent, className = '', children, onClick, onMouseEnter, ...rest }, ref,
) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 18 })
  const sy = useSpring(y, { stiffness: 260, damping: 18 })
  return (
    <motion.button
      ref={ref}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.97 }}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      onMouseMove={(e) => {
        if (!magnetic || rest.disabled) return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.12)
        y.set((e.clientY - r.top - r.height / 2) * 0.2)
      }}
      onMouseLeave={() => { x.set(0); y.set(0) }}
      onMouseEnter={(e) => { if (!silent && !rest.disabled) sound.play('hover'); onMouseEnter?.(e) }}
      onClick={(e) => { if (!silent) sound.play('click'); onClick?.(e) }}
      {...rest}
    >
      {icon && <span className="relative z-[1] -ml-1 transition-transform duration-300 group-hover:scale-110">{icon}</span>}
      <span className="relative z-[1]">{children}</span>
      {iconRight && <span className="relative z-[1] -mr-1 transition-transform duration-300 group-hover:translate-x-1">{iconRight}</span>}
    </motion.button>
  )
})

export function IconButton({ label, children, className = '', active, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`grid h-11 w-11 place-items-center rounded-xl border transition-all duration-300 ${active ? 'border-cyan/50 bg-cyan/10 text-white shadow-[0_0_24px_-6px_var(--color-cyan)]' : 'border-white/10 bg-white/[0.03] text-mist/80 hover:border-white/25 hover:bg-white/[0.07] hover:text-white'} ${className}`}
      {...rest}
      onClick={(e) => { sound.play('click'); rest.onClick?.(e) }}
    >
      {children}
    </button>
  )
}
