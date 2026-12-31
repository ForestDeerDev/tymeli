import { ref, watch, computed } from 'vue'
import { CATEGORY_COLORS, FALLBACK_COLOR } from '../constants/categories'

const STORAGE_KEY = 'tymeli_vue_pomodoro_records'

const pad2 = (n) => String(n).padStart(2, '0')
const formatYMD = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

const TASK_POOL = [
  { taskName: 'Calculus homework', category: 'Study' },
  { taskName: 'English vocabulary', category: 'Study' },
  { taskName: 'Read literature', category: 'Study' },
  { taskName: 'Project development', category: 'Work' },
  { taskName: 'Weekly report', category: 'Work' },
  { taskName: 'Running', category: 'Life' },
  { taskName: 'House chores', category: 'Life' },
  { taskName: 'Guitar practice', category: 'Entertainment' },
  { taskName: 'Free focus', category: '—' }
]
const HOURS_POOL = [8, 9, 10, 11, 14, 15, 16, 20, 21, 22]

const buildMockRecords = () => {
  const list = []
  let id = 1
  const now = new Date()
  for (let i = 364; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const dow = d.getDay()
    const recency = i < 30 ? 3 : i < 90 ? 2 : 1
    const count = Math.floor(Math.random() * recency + (dow === 0 || dow === 6 ? 0 : 1))
    for (let j = 0; j < count; j++) {
      const task = TASK_POOL[Math.floor(Math.random() * TASK_POOL.length)]
      const hour = HOURS_POOL[Math.floor(Math.random() * HOURS_POOL.length)]
      list.push({
        id: id++,
        taskId: null,
        taskName: task.taskName,
        category: task.category,
        minutes: Math.random() < 0.8 ? 25 : 50,
        date: formatYMD(d),
        time: `${pad2(hour)}:${pad2(Math.floor(Math.random() * 60))}`
      })
    }
  }
  return list
}

const cache = localStorage.getItem(STORAGE_KEY)
const records = ref(cache ? JSON.parse(cache) : buildMockRecords())
if (!cache) localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value))

watch(records, (val) => localStorage.setItem(STORAGE_KEY, JSON.stringify(val)), { deep: true })

/** Pomodoro session store with per-task, category, and time-based aggregations. */
export function usePomodoro() {
  const addRecord = ({ taskId = null, taskName = 'Free focus', category = '—', minutes = 25 }) => {
    const now = new Date()
    records.value.unshift({
      id: Date.now(),
      taskId,
      taskName,
      category,
      minutes,
      date: formatYMD(now),
      time: `${pad2(now.getHours())}:${pad2(now.getMinutes())}`
    })
  }

  const removeRecord = (id) => {
    records.value = records.value.filter((r) => r.id !== id)
  }

  const clearRecords = () => {
    records.value = []
  }

  const totalPomodoros = computed(() => records.value.length)
  const totalMinutes = computed(() => records.value.reduce((sum, r) => sum + r.minutes, 0))
  const todayPomodoros = computed(() => {
    const today = formatYMD(new Date())
    return records.value.filter((r) => r.date === today).length
  })

  const taskStats = computed(() => {
    const map = new Map()
    records.value.forEach((r) => {
      const key = r.taskId ?? r.taskName
      if (!map.has(key)) {
        map.set(key, {
          taskId: r.taskId,
          taskName: r.taskName,
          category: r.category,
          count: 0,
          minutes: 0,
          lastDate: r.date
        })
      }
      const item = map.get(key)
      item.count += 1
      item.minutes += r.minutes
      if (r.date > item.lastDate) item.lastDate = r.date
    })
    return [...map.values()].sort((a, b) => b.count - a.count)
  })

  const weekTrend = computed(() => {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = formatYMD(d)
      days.push({
        date: key,
        label: names[d.getDay()],
        count: records.value.filter((r) => r.date === key).length
      })
    }
    return days
  })

  const categoryStats = computed(() => {
    const map = new Map()
    records.value.forEach((r) => {
      const key = r.category || '—'
      if (!map.has(key)) map.set(key, { name: key, minutes: 0, count: 0 })
      const item = map.get(key)
      item.minutes += r.minutes
      item.count += 1
    })
    return [...map.values()]
      .map((s) => ({ ...s, color: CATEGORY_COLORS[s.name] || FALLBACK_COLOR }))
      .sort((a, b) => b.minutes - a.minutes)
  })

  const hourlyStats = computed(() => {
    const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, minutes: 0 }))
    records.value.forEach((r) => {
      const h = parseInt(String(r.time || '').slice(0, 2), 10)
      if (!Number.isNaN(h) && hours[h]) hours[h].minutes += r.minutes
    })
    return hours
  })

  const monthTrend = computed(() => {
    const byDate = new Map()
    records.value.forEach((r) => byDate.set(r.date, (byDate.get(r.date) || 0) + r.minutes))
    const days = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = formatYMD(d)
      days.push({
        date: key,
        label: `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`,
        minutes: byDate.get(key) || 0
      })
    }
    return days
  })

  const yearTrend = computed(() => {
    const byMonth = new Map()
    records.value.forEach((r) => {
      const key = String(r.date || '').slice(0, 7)
      if (key) byMonth.set(key, (byMonth.get(key) || 0) + r.minutes)
    })
    const months = []
    const MONTHS_SHORT = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec'
    ]
    const now = new Date()
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`
      months.push({ date: key, label: MONTHS_SHORT[d.getMonth()], minutes: byMonth.get(key) || 0 })
    }
    return months
  })

  return {
    records,
    addRecord,
    removeRecord,
    clearRecords,
    totalPomodoros,
    totalMinutes,
    todayPomodoros,
    taskStats,
    weekTrend,
    categoryStats,
    hourlyStats,
    monthTrend,
    yearTrend
  }
}
