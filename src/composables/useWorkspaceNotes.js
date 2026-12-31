import { ref, watch } from 'vue'

const STORAGE_KEY = 'tymeli_workspace_notes'

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

const loaded = load()
const notes = ref(loaded ?? [])
const hasCache = loaded !== null

const LEA_SEED_KEY = 'tymeli_notes_seeded_lea_v1'
const NOW = Date.now()
const DAY = 86400000

const LEA_DEMO_NOTES = [
  {
    id: 'note_lea_1',
    workspaceId: 'ws_lea',
    title: 'QMediaPlayer playback core pitfalls',
    content:
      '1. On Windows the WASAPI backend is used by default; 48kHz exclusive mode may conflict with the system mixer, so create QAudioOutput explicitly;\n2. Reading position() right after setSource always returns 0; wait for mediaStatus to become LoadedMedia before reading duration;\n3. Some backends do not emit a callback when seek completes; use throttled positionChanged updates to refresh the progress bar.',
    createdAt: NOW - DAY * 6,
    updatedAt: NOW - DAY
  },
  {
    id: 'note_lea_2',
    workspaceId: 'ws_lea',
    title: 'Frameless window approaches compared',
    content:
      'Option A: FramelessWindowHint + custom title bar, consistent look, but edge resizing must be handled manually;\nOption B: keep the native title bar, less work but inconsistent across platforms.\nDecision: choose A, use startSystemMove / startSystemResize for dragging, and fall back to native decorations on Wayland.',
    createdAt: NOW - DAY * 12,
    updatedAt: NOW - DAY * 3
  },
  {
    id: 'note_lea_3',
    workspaceId: 'ws_lea',
    title: 'Playlist data structure design',
    content:
      'Playlist uses QVector<TrackMeta>, where TrackMeta contains path / title / artist / album / durationMs.\nShuffle uses a shuffled queue instead of a random pick per step, ensuring no repeats in a full cycle;\nThe current track index is kept as a QPersistentModelIndex to survive list reordering.',
    createdAt: NOW - DAY * 3,
    updatedAt: NOW - DAY / 2
  }
]

const STUDY_SEED_KEY = 'tymeli_notes_seeded_study_v1'

const STUDY_DEMO_NOTES = [
  {
    id: 'note_study_1',
    workspaceId: 'ws_study',
    title: 'Vue 3 reactivity quick notes',
    content:
      'reactive wraps objects in a Proxy, collecting dependencies in get (track) and triggering updates in set (trigger);\nref wraps primitive values in a .value box and uses reactive underneath;\nNote: destructuring a reactive object loses reactivity, use toRefs or ref directly; shallowReactive / shallowRef only proxy the first level, which helps performance on large lists.',
    createdAt: NOW - DAY * 8,
    updatedAt: NOW - DAY * 2
  },
  {
    id: 'note_study_2',
    workspaceId: 'ws_study',
    title: 'Binary tree traversal templates (recursive + iterative)',
    content:
      'Pre-order: root-left-right; in-order: left-root-right; post-order: left-right-root.\nIterative idea: use a stack to simulate the call stack; for in-order, push left all the way, pop and output, then move to the right subtree;\nLevel order uses a queue, recording the size of each level before looping;\nLowest common ancestor (LCA): post-order recursion, return the node when matched, and the current root is the LCA when both sides are non-null.',
    createdAt: NOW - DAY * 5,
    updatedAt: NOW - DAY
  },
  {
    id: 'note_study_3',
    workspaceId: 'ws_study',
    title: 'Reading notes: Red Book Chapter 7 - Prototypes and Inheritance',
    content:
      'Every function has prototype; every instance has __proto__ pointing to its constructor prototype;\nThe prototype chain is essentially lookups up the __proto__ chain;\nclass is syntax sugar for prototypal inheritance; extends uses parasitic combination inheritance (Object.create to link prototypes + borrowing the constructor for arguments), more reliable than hand-written ES5.',
    createdAt: NOW - DAY * 2,
    updatedAt: NOW - DAY / 2
  }
]

// Seed missing demo notes on first run (or when a previous seed was never persisted),
// then write the merged list right away so a reload keeps the seeded data.
const seedDemoNotes = (seedKey, demo) => {
  if (localStorage.getItem(seedKey) && hasCache) return false
  const known = new Set(notes.value.map((n) => n.id))
  demo.forEach((n) => {
    if (!known.has(n.id)) notes.value.push(n)
  })
  localStorage.setItem(seedKey, '1')
  return true
}

let seeded = false
if (seedDemoNotes(STUDY_SEED_KEY, STUDY_DEMO_NOTES)) seeded = true
if (seedDemoNotes(LEA_SEED_KEY, LEA_DEMO_NOTES)) seeded = true
if (seeded) localStorage.setItem(STORAGE_KEY, JSON.stringify(notes.value))

watch(
  notes,
  (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
  },
  { deep: true }
)

/** Workspace-scoped notes store. */
export function useWorkspaceNotes() {
  const notesOf = (workspaceId) => notes.value.filter((n) => n.workspaceId === workspaceId)

  const countNotes = (workspaceId) => notesOf(workspaceId).length

  const addNote = (workspaceId, { title, content }) => {
    const now = Date.now()
    notes.value.push({
      id: `note_${now}_${Math.random().toString(36).slice(2, 6)}`,
      workspaceId,
      title: (title || '').trim() || 'Untitled note',
      content: (content || '').trim(),
      createdAt: now,
      updatedAt: now
    })
  }

  const updateNote = (id, patch) => {
    const note = notes.value.find((n) => n.id === id)
    if (note) Object.assign(note, patch, { updatedAt: Date.now() })
  }

  const removeNote = (id) => {
    notes.value = notes.value.filter((n) => n.id !== id)
  }

  const removeByWorkspace = (workspaceId) => {
    notes.value = notes.value.filter((n) => n.workspaceId !== workspaceId)
  }

  return { notes, notesOf, countNotes, addNote, updateNote, removeNote, removeByWorkspace }
}
