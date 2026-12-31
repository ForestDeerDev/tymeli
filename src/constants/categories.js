import {
  GraduationCap,
  BriefcaseBusiness,
  Coffee,
  Gamepad2,
  HeartPulse,
  Palette
} from 'lucide-vue-next'

export const CATEGORIES = [
  { name: 'Study', color: '#6366f1', gradient: ['#6366f1', '#818cf8'], icon: GraduationCap },
  { name: 'Work', color: '#10b981', gradient: ['#10b981', '#34d399'], icon: BriefcaseBusiness },
  { name: 'Life', color: '#f59e0b', gradient: ['#f59e0b', '#fbbf24'], icon: Coffee },
  { name: 'Entertainment', color: '#ec4899', gradient: ['#ec4899', '#f472b6'], icon: Gamepad2 },
  { name: 'Health', color: '#ef4444', gradient: ['#ef4444', '#f87171'], icon: HeartPulse },
  { name: 'Art', color: '#a855f7', gradient: ['#a855f7', '#c084fc'], icon: Palette }
]

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name)

export const CATEGORY_COLORS = Object.fromEntries(CATEGORIES.map((c) => [c.name, c.color]))

export const CATEGORY_ICONS = Object.fromEntries(CATEGORIES.map((c) => [c.name, c.icon]))

export const CATEGORY_GRADIENTS = Object.fromEntries(CATEGORIES.map((c) => [c.name, c.gradient]))

export const FALLBACK_COLOR = '#94a3b8'
export const FALLBACK_GRADIENT = ['#64748b', '#94a3b8']
