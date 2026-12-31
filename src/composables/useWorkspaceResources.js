import { ref, watch } from 'vue'

const STORAGE_KEY = 'tymeli_workspace_resources'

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
const resources = ref(loaded ?? [])
const hasCache = loaded !== null

const LEA_SEED_KEY = 'tymeli_resources_seeded_lea_v1'
const NOW = Date.now()
const DAY = 86400000

const LEA_DEMO_RESOURCES = [
  {
    id: 'res_lea_1',
    workspaceId: 'ws_lea',
    title: 'Qt Multimedia module docs',
    url: 'https://doc.qt.io/qt-6/qtmultimedia-index.html',
    desc: 'Overview of playback, recording and audio/video frameworks, including the backend support matrix per platform',
    createdAt: NOW - DAY * 10
  },
  {
    id: 'res_lea_2',
    workspaceId: 'ws_lea',
    title: 'QMediaPlayer class reference',
    url: 'https://doc.qt.io/qt-6/qmediaplayer.html',
    desc: 'Core playback API; focus on setSource / play / position and related signals',
    createdAt: NOW - DAY * 9
  },
  {
    id: 'res_lea_3',
    workspaceId: 'ws_lea',
    title: 'Qt Style Sheets reference',
    url: 'https://doc.qt.io/qt-6/stylesheet-reference.html',
    desc: 'QSS syntax and widget pseudo-state list; the dark theme relies on this',
    createdAt: NOW - DAY * 7
  },
  {
    id: 'res_lea_4',
    workspaceId: 'ws_lea',
    title: 'TagLib audio metadata library',
    url: 'https://taglib.org/',
    desc: 'Read ID3 / FLAC tags and embedded covers; integrates directly into CMake builds',
    createdAt: NOW - DAY * 5
  },
  {
    id: 'res_lea_5',
    workspaceId: 'ws_lea',
    title: 'LRC lyrics format reference',
    url: 'https://en.wikipedia.org/wiki/LRC_(file_format)',
    desc: 'Line-by-line timestamp syntax; the source requirement for the synced lyrics module',
    createdAt: NOW - DAY * 2
  }
]

const STUDY_SEED_KEY = 'tymeli_resources_seeded_study_v1'

const STUDY_DEMO_RESOURCES = [
  {
    id: 'res_study_1',
    workspaceId: 'ws_study',
    title: 'Vue 3 official docs',
    url: 'https://cn.vuejs.org',
    desc: 'Core reference for Composition API, reactivity and component design; read the guide before checking the API',
    createdAt: NOW - DAY * 11
  },
  {
    id: 'res_study_2',
    workspaceId: 'ws_study',
    title: 'Vue.js Design and Implementation',
    url: 'https://book.douban.com/subject/35768338/',
    desc: 'Understand the reactivity system, renderer and compiler from the source level; essential for advanced frontend',
    createdAt: NOW - DAY * 9
  },
  {
    id: 'res_study_3',
    workspaceId: 'ws_study',
    title: 'LeetCode problem set',
    url: 'https://leetcode.cn/problemset/',
    desc: 'Practice by data structure and algorithm topics, and collect common templates from the discussion area',
    createdAt: NOW - DAY * 7
  },
  {
    id: 'res_study_4',
    workspaceId: 'ws_study',
    title: 'TypeScript handbook',
    url: 'https://www.typescriptlang.org/zh/docs/',
    desc: 'Quick reference for generics, conditional types and utility types when writing type definitions',
    createdAt: NOW - DAY * 4
  },
  {
    id: 'res_study_5',
    workspaceId: 'ws_study',
    title: 'MDN Web Docs',
    url: 'https://developer.mozilla.org/zh-CN/',
    desc: 'Authoritative docs for web APIs and CSS layout, including compatibility tables',
    createdAt: NOW - DAY * 2
  }
]

// Seed missing demo resources on first run (or when a previous seed was never persisted),
// then write the merged list right away so a reload keeps the seeded data.
const seedDemoResources = (seedKey, demo) => {
  if (localStorage.getItem(seedKey) && hasCache) return false
  const known = new Set(resources.value.map((r) => r.id))
  demo.forEach((r) => {
    if (!known.has(r.id)) resources.value.push(r)
  })
  localStorage.setItem(seedKey, '1')
  return true
}

let seeded = false
if (seedDemoResources(STUDY_SEED_KEY, STUDY_DEMO_RESOURCES)) seeded = true
if (seedDemoResources(LEA_SEED_KEY, LEA_DEMO_RESOURCES)) seeded = true
if (seeded) localStorage.setItem(STORAGE_KEY, JSON.stringify(resources.value))

watch(
  resources,
  (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
  },
  { deep: true }
)

/** Workspace-scoped reference-link store (text and links only, no binary files). */
export function useWorkspaceResources() {
  const resourcesOf = (workspaceId) => resources.value.filter((r) => r.workspaceId === workspaceId)

  const countResources = (workspaceId) => resourcesOf(workspaceId).length

  const addResource = (workspaceId, { title, url, desc }) => {
    resources.value.push({
      id: `res_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      workspaceId,
      title: (title || '').trim() || 'Untitled resource',
      url: (url || '').trim(),
      desc: (desc || '').trim(),
      createdAt: Date.now()
    })
  }

  const updateResource = (id, patch) => {
    const res = resources.value.find((r) => r.id === id)
    if (res) Object.assign(res, patch)
  }

  const removeResource = (id) => {
    resources.value = resources.value.filter((r) => r.id !== id)
  }

  const removeByWorkspace = (workspaceId) => {
    resources.value = resources.value.filter((r) => r.workspaceId !== workspaceId)
  }

  return {
    resources,
    resourcesOf,
    countResources,
    addResource,
    updateResource,
    removeResource,
    removeByWorkspace
  }
}
