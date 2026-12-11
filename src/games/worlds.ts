import type { WorldContent, WorldId, WorldMeta } from './types'

export const WORLDS: WorldMeta[] = [
  {
    id: 'cyber', index: 1, title: 'Cyber Shield', category: 'Cybersecurity',
    tagline: 'Defend the network. Outsmart the threat.',
    description: 'Step into a security operations centre. Spot weak passwords, unmask phishing and defend the core.',
    accent: '#45e3ff', accent2: '#2f6bff',
    badge: { id: 'cyber-defender', name: 'Cyber Defender', line: 'Guardian of the digital frontier' },
    levelTitles: ['Password Detective', 'Phishing Hunter', 'Safe or Unsafe?', 'Digital Security Challenge', 'Protect the System'],
  },
  {
    id: 'code', index: 2, title: 'Code Quest', category: 'Programming',
    tagline: 'Read the code. Bend the logic.',
    description: 'A holographic programming lab. Predict outputs, squash bugs, speak binary and program a robot.',
    accent: '#a48bff', accent2: '#4d7cff',
    badge: { id: 'code-explorer', name: 'Code Explorer', line: 'Fluent in the language of machines' },
    levelTitles: ['Logic Starter', 'Find the Bug', 'Number Challenge', 'Algorithm Adventure', 'Mini Coding Mission'],
  },
  {
    id: 'circuit', index: 3, title: 'Circuit Masters', category: 'Electronics',
    tagline: 'Route the current. Light the world.',
    description: 'An electronics lab of glowing boards. Identify parts, wire real circuits and master Ohm’s law.',
    accent: '#ffb547', accent2: '#45e3ff',
    badge: { id: 'circuit-master', name: 'Circuit Master', line: 'Commander of current and voltage' },
    levelTitles: ['Component Explorer', 'Circuit Connection', 'Electronic Detective', 'Voltage Challenge', 'Light Up the Circuit'],
  },
  {
    id: 'brain', index: 4, title: 'Tech Brain Arena', category: 'Logical Thinking',
    tagline: 'Patterns. Numbers. Memory. Logic.',
    description: 'A holographic intelligence arena. Crack sequences, solve number riddles and train your memory.',
    accent: '#d7c8ff', accent2: '#8c72ff',
    badge: { id: 'logic-champion', name: 'Logic Champion', line: 'Sharpest mind in the arena' },
    levelTitles: ['Pattern Finder', 'Number Master', 'Memory Matrix', 'Logic Explorer', 'Brain Champion'],
  },
  {
    id: 'explorer', index: 5, title: 'Digital World Explorer', category: 'Emerging Technology',
    tagline: 'AI. Robots. Cloud. A connected future.',
    description: 'Tour a smart city of tomorrow. Discover AI, robotics, cloud computing and the Internet of Things.',
    accent: '#f1c776', accent2: '#45a6ff',
    badge: { id: 'future-innovator', name: 'Future Innovator', line: 'Architect of the connected world' },
    levelTitles: ['AI Discovery', 'Robotics Mission', 'Cloud Explorer', 'IoT Challenge', 'Future Technology Mission'],
  },
]

export const LEVELS_PER_WORLD = 5
export const TOTAL_LEVELS = WORLDS.length * LEVELS_PER_WORLD

export function worldById(id: string): WorldMeta | undefined {
  return WORLDS.find((w) => w.id === id)
}

/** Game content is code-split: a world's levels load only when the student enters it. */
export function loadWorldContent(id: WorldId): Promise<WorldContent> {
  switch (id) {
    case 'cyber': return import('./content/cyber').then((m) => m.default)
    case 'code': return import('./content/code').then((m) => m.default)
    case 'circuit': return import('./content/circuit').then((m) => m.default)
    case 'brain': return import('./content/brain').then((m) => m.default)
    case 'explorer': return import('./content/explorer').then((m) => m.default)
  }
}

export const EXTRA_BADGES = [
  { id: 'first-mission', name: 'First Mission', line: 'Completed your first level' },
  { id: 'flawless', name: 'Flawless', line: 'Cleared a level without a single mistake' },
  { id: 'grand-master', name: 'Futureverse Grand Master', line: 'Conquered all 25 levels' },
]
