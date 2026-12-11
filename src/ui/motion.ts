import type { Transition, Variants } from 'framer-motion'

export const EASE = [0.22, 1, 0.36, 1] as const
export const cinematic: Transition = { duration: 0.9, ease: EASE }
export const quick: Transition = { duration: 0.35, ease: EASE }

export const screen: Variants = {
  initial: { opacity: 0, scale: 1.015, filter: 'blur(10px)' },
  animate: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
  exit: { opacity: 0, scale: 0.985, filter: 'blur(8px)', transition: { duration: 0.45, ease: EASE } },
}

export const rise: Variants = {
  initial: { opacity: 0, y: 22 },
  animate: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.08 * i } }),
}

export const stagger = (gap = 0.07, delay = 0): Variants => ({
  animate: { transition: { staggerChildren: gap, delayChildren: delay } },
})
