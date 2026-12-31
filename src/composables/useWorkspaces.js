import { ref, watch } from 'vue'
import { useTasks } from './useTasks'
import { useWorkspaceNotes } from './useWorkspaceNotes'
import { useWorkspaceResources } from './useWorkspaceResources'

const STORAGE_KEY = 'tymeli_workspaces'

export const WORKSPACE_COLORS = [
  '#0ea5e9',
  '#10b981',
  '#6366f1',
  '#f59e0b',
  '#ec4899',
  '#14b8a6',
  '#8b5cf6',
  '#ef4444'
]

const DEFAULT_WORKSPACES = [
  {
    id: 'ws_lea',
    name: 'Lea Player',
    subtitle: 'Qt / C++',
    color: '#10b981',
    description:
      'Cross-platform music player built with Qt / C++, with custom UI rendering and local audio playback.'
  },
  {
    id: 'ws_gallery',
    name: 'Virtual Art Gallery',
    subtitle: 'Vue / Spring Boot',
    color: '#6366f1',
    description:
      'Online virtual gallery: Vue 3 frontend + Spring Boot backend, with 3D exhibition roaming and artwork management.'
  },
  {
    id: 'ws_study',
    name: 'Personal Study',
    subtitle: 'Study Plan',
    color: '#f59e0b',
    description: 'Personal study plan: advanced frontend, algorithm practice, and reading notes.'
  }
]

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    // Backfill description for workspaces saved before the field existed
    return parsed.map((w) => ({ description: '', ...w }))
  } catch {
    return null
  }
}

const workspaces = ref(load() ?? DEFAULT_WORKSPACES)

watch(
  workspaces,
  (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
  },
  { deep: true }
)

/** Shared workspace (project container) store; a task belongs to at most one workspace. */
export function useWorkspaces() {
  const { tasks } = useTasks()
  const { removeByWorkspace: removeNotesOf } = useWorkspaceNotes()
  const { removeByWorkspace: removeResourcesOf } = useWorkspaceResources()

  const workspaceById = (id) => workspaces.value.find((w) => w.id === id) || null

  const countTasks = (id) => tasks.value.filter((t) => t.workspaceId === id).length

  const addWorkspace = ({ name, subtitle, color, description }) => {
    workspaces.value.push({
      id: `ws_${Date.now()}`,
      name: name.trim(),
      subtitle: (subtitle || '').trim(),
      color: color || WORKSPACE_COLORS[0],
      description: (description || '').trim()
    })
  }

  const updateWorkspace = (id, patch) => {
    const ws = workspaceById(id)
    if (ws) Object.assign(ws, patch)
  }

  // Deleting a workspace unlinks its tasks but cascade-deletes its notes and resources
  const removeWorkspace = (id) => {
    tasks.value.forEach((t) => {
      if (t.workspaceId === id) t.workspaceId = null
    })
    removeNotesOf(id)
    removeResourcesOf(id)
    workspaces.value = workspaces.value.filter((w) => w.id !== id)
  }

  // Latin names use the first two letters uppercased; CJK names use the first character
  const deriveAbbr = (name) => {
    const latin = name.match(/[A-Za-z]+/)
    if (latin) return latin[0].slice(0, 2).toUpperCase()
    return name.trim().slice(0, 1) || '?'
  }

  return {
    workspaces,
    workspaceById,
    countTasks,
    addWorkspace,
    updateWorkspace,
    removeWorkspace,
    deriveAbbr
  }
}
