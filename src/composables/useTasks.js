import { ref, watch, computed } from 'vue'

const STORAGE_KEY = 'tymeli_vue_tasks_final'

const DEFAULT_TASKS = [
  {
    id: 101,
    name: 'Complete Vue 3 component communication and dynamic style lab',
    category: 'Study',
    priority: 'High',
    deadline: '2026-12-08',
    timeRange: '09:00 ~ 11:30',
    remark: 'Verify props, emit, slots, and the three priority border styles',
    finished: false
  },
  {
    id: 102,
    name: 'Organize frontend prototype design review materials',
    category: 'Work',
    priority: 'Medium',
    deadline: '2026-12-04',
    timeRange: '14:00 ~ 16:00',
    remark: 'Export page screenshots and add interaction notes',
    finished: false
  },
  {
    id: 103,
    name: 'Evening 5 km outdoor jog and stretching',
    category: 'Life',
    priority: 'Low',
    deadline: '2026-12-02',
    timeRange: '18:30 ~ 19:30',
    remark: 'Remember to relax shoulders, neck and legs',
    finished: true
  },
  {
    id: 104,
    name: 'Review JavaScript async programming and Promise chains',
    category: 'Study',
    priority: 'High',
    deadline: '2026-12-05',
    timeRange: '19:00 ~ 21:00',
    remark: 'Organize notes on async/await and the event loop',
    finished: false
  },
  {
    id: 105,
    name: 'Finish weekly team report and progress sync',
    category: 'Work',
    priority: 'Medium',
    deadline: '2026-12-03',
    timeRange: '16:00 ~ 17:00',
    remark: 'Summarize team output and risk items this week',
    finished: false
  },
  {
    id: 106,
    name: 'Buy breakfast groceries for next week',
    category: 'Life',
    priority: 'Low',
    deadline: '2026-12-06',
    timeRange: '08:00 ~ 08:30',
    remark: 'Milk, oats and fruit',
    finished: false
  },
  {
    id: 107,
    name: 'Fix task card style overflow on mobile',
    category: 'Work',
    priority: 'High',
    deadline: '2026-12-02',
    timeRange: '20:00 ~ 22:00',
    remark: 'Check button wrapping at 375px width',
    finished: false
  },
  {
    id: 108,
    name: 'Read Chapter 6 of "Vue.js Design and Implementation"',
    category: 'Study',
    priority: 'Medium',
    deadline: '2026-12-10',
    timeRange: '21:00 ~ 22:00',
    remark: 'Record questions about reactivity internals',
    finished: false
  },
  {
    id: 109,
    name: 'Book dental follow-up appointment',
    category: 'Life',
    priority: 'Medium',
    deadline: '2026-12-01',
    timeRange: '10:00 ~ 10:30',
    remark: 'Online booking completed',
    finished: true
  },
  {
    id: 110,
    name: 'Organize Git commits and tag the release',
    category: 'Work',
    priority: 'Low',
    deadline: '2026-11-30',
    timeRange: '15:00 ~ 16:00',
    remark: 'Archive v1.0 release',
    finished: true
  },
  {
    id: 111,
    name: 'Prepare outline for final defense presentation',
    category: 'Study',
    priority: 'High',
    deadline: '2026-12-12',
    timeRange: '09:00 ~ 11:00',
    remark: 'Highlight Composition API and component splitting',
    finished: false
  },
  {
    id: 112,
    name: 'Clean up desktop and archive files',
    category: 'Life',
    priority: 'Low',
    deadline: '2026-12-04',
    timeRange: '17:00 ~ 18:00',
    remark: 'Sort by course and project',
    finished: true
  },
  {
    id: 113,
    name: 'Improve Pomodoro timer accuracy and alert sound',
    category: 'Work',
    priority: 'Medium',
    deadline: '2026-12-07',
    timeRange: '14:30 ~ 16:30',
    remark: 'Avoid timer drift in background tabs',
    finished: false
  },
  {
    id: 114,
    name: 'Practice watercolor still life and take color notes',
    category: 'Art',
    priority: 'Medium',
    deadline: '2026-12-09',
    timeRange: '19:30 ~ 21:00',
    remark: 'Copy a fruit still life and record warm/cool color contrast parameters',
    finished: false
  },
  {
    id: 115,
    name: 'Play two rounds of games with friends to relax',
    category: 'Entertainment',
    priority: 'Low',
    deadline: '2026-12-09',
    timeRange: '21:30 ~ 23:00',
    remark: 'Keep it to two rounds so it does not affect rest',
    finished: false
  },
  {
    id: 116,
    name: 'Complete one intensive English listening session',
    category: 'Study',
    priority: 'Medium',
    deadline: '2026-12-09',
    timeRange: '08:00 ~ 09:00',
    remark: 'Intensively listen to TED talks and build a vocabulary list',
    finished: true
  },
  {
    id: 117,
    name: 'Tidy room and hang laundry after lunch nap',
    category: 'Life',
    priority: 'Low',
    deadline: '2026-12-09',
    timeRange: '13:00 ~ 14:00',
    remark: 'Water the plants while at it',
    finished: true
  }
]

const LEA_SEED_KEY = 'tymeli_tasks_seeded_lea_v1'

const LEA_DEMO_TASKS = [
  {
    id: 201,
    name: 'Integrate QMediaPlayer for audio decoding and playback core',
    category: 'Work',
    priority: 'High',
    deadline: '2026-12-11',
    timeRange: '09:30 ~ 12:00',
    remark: 'Handle sample rate compatibility of the WASAPI backend on Windows',
    finished: false,
    workspaceId: 'ws_lea'
  },
  {
    id: 202,
    name: 'Implement drag-and-drop playlist sorting and current track highlight',
    category: 'Work',
    priority: 'Medium',
    deadline: '2026-12-09',
    timeRange: '14:00 ~ 17:00',
    remark: 'Refresh bottom bar cover and progress bar when double-clicking to switch tracks',
    finished: false,
    workspaceId: 'ws_lea'
  },
  {
    id: 203,
    name: 'Design dark theme QSS stylesheet and overall color scheme',
    category: 'Work',
    priority: 'Medium',
    deadline: '2026-12-05',
    timeRange: '20:00 ~ 22:00',
    remark: 'Primary color #10b981, hover states use an 8% opacity overlay',
    finished: true,
    workspaceId: 'ws_lea'
  },
  {
    id: 204,
    name: 'Wrap frameless window and custom title bar dragging',
    category: 'Work',
    priority: 'High',
    deadline: '2026-12-02',
    timeRange: '10:00 ~ 12:00',
    remark: 'Edge resizing must work on macOS and Linux/Wayland',
    finished: true,
    workspaceId: 'ws_lea'
  },
  {
    id: 205,
    name: 'Lyrics parsing and line-by-line synced scrolling',
    category: 'Work',
    priority: 'Medium',
    deadline: '2026-12-14',
    timeRange: '19:00 ~ 21:30',
    remark: 'Support LRC timestamp tolerance and automatic encoding detection',
    finished: false,
    workspaceId: 'ws_lea'
  },
  {
    id: 206,
    name: 'Fix volume slider audio pop on Linux',
    category: 'Work',
    priority: 'Low',
    deadline: '2026-11-28',
    timeRange: '16:00 ~ 18:00',
    remark: 'Switched to smooth interpolation in setVolume and verified regression',
    finished: true,
    workspaceId: 'ws_lea'
  },
  {
    id: 207,
    name: 'Organize CMake build scripts and cross-platform packaging docs',
    category: 'Study',
    priority: 'Medium',
    deadline: '2026-12-18',
    timeRange: '15:00 ~ 17:30',
    remark: 'Add windeployqt and linuxdeploy packaging steps',
    finished: false,
    workspaceId: 'ws_lea'
  }
]

const STUDY_SEED_KEY = 'tymeli_tasks_seeded_study_v1'

const STUDY_DEMO_TASKS = [
  {
    id: 301,
    name: 'Deep dive into Vue 3 reactivity and Proxy interception pitfalls',
    category: 'Study',
    priority: 'High',
    deadline: '2026-12-11',
    timeRange: '09:00 ~ 11:30',
    remark: 'Compare Object.defineProperty and Proxy for arrays and property additions',
    finished: false,
    workspaceId: 'ws_study'
  },
  {
    id: 302,
    name: 'Solve 10 LeetCode binary tree problems',
    category: 'Study',
    priority: 'High',
    deadline: '2026-12-10',
    timeRange: '20:00 ~ 22:00',
    remark:
      'Cover pre/in/post-order traversal, level order and LCA; collect recursive and iterative templates',
    finished: false,
    workspaceId: 'ws_study'
  },
  {
    id: 303,
    name: 'Organize reading notes for Chapter 7 of "Professional JavaScript for Web Developers"',
    category: 'Study',
    priority: 'Medium',
    deadline: '2026-12-08',
    timeRange: '21:00 ~ 22:30',
    remark: 'Map out prototype chains, prototypal inheritance and class syntax sugar',
    finished: true,
    workspaceId: 'ws_study'
  },
  {
    id: 304,
    name: 'Complete TypeScript generics and conditional types exercises',
    category: 'Study',
    priority: 'Medium',
    deadline: '2026-12-12',
    timeRange: '19:00 ~ 21:00',
    remark:
      'Implement Pick / Omit / ReturnType by hand and understand infer in function return types',
    finished: false,
    workspaceId: 'ws_study'
  },
  {
    id: 305,
    name: 'Review CSS Grid and container query layouts',
    category: 'Study',
    priority: 'Low',
    deadline: '2026-12-06',
    timeRange: '10:00 ~ 11:00',
    remark: 'Refactor responsive cards with container-type instead of media query breakpoints',
    finished: true,
    workspaceId: 'ws_study'
  },
  {
    id: 306,
    name: 'Write a blog draft on frontend engineering',
    category: 'Study',
    priority: 'Medium',
    deadline: '2026-12-14',
    timeRange: '14:00 ~ 16:00',
    remark: 'Cover Vite dependency pre-bundling, ESLint rule layering and CI checks',
    finished: false,
    workspaceId: 'ws_study'
  },
  {
    id: 307,
    name: 'Memorize CET-6 core vocabulary List 3',
    category: 'Study',
    priority: 'Low',
    deadline: '2026-12-09',
    timeRange: '08:00 ~ 08:45',
    remark: '60 words; review List 1 and List 2 with the Ebbinghaus curve',
    finished: true,
    workspaceId: 'ws_study'
  }
]

const normalize = (list) => list.map((t) => ({ timeRange: 'No time set', ...t }))

const cache = localStorage.getItem(STORAGE_KEY)
const tasks = ref(cache ? normalize(JSON.parse(cache)) : normalize(DEFAULT_TASKS))

// Seed missing demo tasks on first run (or when a previous seed was never persisted),
// then write the merged list right away so a reload keeps the seeded data.
const seedDemoTasks = (seedKey, demo) => {
  if (localStorage.getItem(seedKey) && cache) return false
  const known = new Set(tasks.value.map((t) => t.id))
  const missing = demo.filter((t) => !known.has(t.id))
  missing.reverse().forEach((t) => tasks.value.unshift(t))
  localStorage.setItem(seedKey, '1')
  return true
}

let seeded = false
if (seedDemoTasks(LEA_SEED_KEY, LEA_DEMO_TASKS)) seeded = true
if (seedDemoTasks(STUDY_SEED_KEY, STUDY_DEMO_TASKS)) seeded = true
if (seeded) localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.value))

watch(
  tasks,
  (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
  },
  { deep: true }
)

/** Shared task store used by the dashboard, list, and calendar views. */
export function useTasks() {
  const unfinishedCount = computed(() => tasks.value.filter((t) => !t.finished).length)
  const hasFinished = computed(() => tasks.value.some((t) => t.finished))

  const addTask = (task) => tasks.value.unshift(task)

  const toggleFinish = (id) => {
    const item = tasks.value.find((t) => t.id === id)
    if (item) item.finished = !item.finished
  }

  const deleteTask = (id) => {
    tasks.value = tasks.value.filter((t) => t.id !== id)
  }

  const updateTask = (updated) => {
    const idx = tasks.value.findIndex((t) => t.id === updated.id)
    if (idx !== -1) tasks.value[idx] = updated
  }

  const clearFinished = () => {
    tasks.value = tasks.value.filter((t) => !t.finished)
  }

  const setFinishedByIds = (ids, finished) => {
    tasks.value.forEach((t) => {
      if (ids.includes(t.id)) t.finished = finished
    })
  }

  const deleteByIds = (ids) => {
    tasks.value = tasks.value.filter((t) => !ids.includes(t.id))
  }

  return {
    tasks,
    unfinishedCount,
    hasFinished,
    addTask,
    toggleFinish,
    deleteTask,
    updateTask,
    clearFinished,
    setFinishedByIds,
    deleteByIds
  }
}
