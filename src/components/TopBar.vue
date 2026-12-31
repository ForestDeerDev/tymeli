<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTasks } from '../composables/useTasks'
import { Search, Download, ChevronDown, Timer, Bell } from 'lucide-vue-next'

const router = useRouter()
const { tasks } = useTasks()

const keyword = ref('')
const showReminders = ref(false)
const showExportMenu = ref(false)

const pad2 = (n) => String(n).padStart(2, '0')
const todayStr = (() => {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
})()

const overdueTasks = computed(() =>
  tasks.value.filter((t) => !t.finished && t.deadline && t.deadline < todayStr)
)
const todayTasks = computed(() => tasks.value.filter((t) => !t.finished && t.deadline === todayStr))
const reminderCount = computed(() => overdueTasks.value.length + todayTasks.value.length)

const searchTask = () => {
  const kw = keyword.value.trim()
  if (!kw) return
  showReminders.value = false
  router.push({ path: '/tasks', query: { q: kw } })
}

const downloadBlob = (content, filename, mime) => {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const exportTxt = () => {
  const total = tasks.value.length
  const finished = tasks.value.filter((t) => t.finished).length
  const catCount = {}
  for (const t of tasks.value) {
    catCount[t.category] = (catCount[t.category] || 0) + 1
  }
  const lines = [
    `Tymeli Task Summary (${todayStr})`,
    '--------------------------------',
    `Total tasks: ${total}`,
    `Completed: ${finished}`,
    `Unfinished: ${total - finished}`,
    `Overdue unfinished: ${overdueTasks.value.length}`,
    '',
    'Category breakdown:',
    ...Object.entries(catCount).map(([name, count]) => `  ${name}: ${count}`)
  ]
  downloadBlob(lines.join('\n'), `tymeli-summary-${todayStr}.txt`, 'text/plain;charset=utf-8')
}

const exportCsv = () => {
  const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const header = 'Name,Category,Deadline,Completed'
  const rows = tasks.value.map((t) =>
    [cell(t.name), cell(t.category), cell(t.deadline), t.finished ? 'Yes' : 'No'].join(',')
  )
  downloadBlob(
    '\ufeff' + [header, ...rows].join('\n'),
    `tymeli-tasks-${todayStr}.csv`,
    'text/csv;charset=utf-8'
  )
}

const exportJson = () => {
  downloadBlob(
    JSON.stringify(tasks.value, null, 2),
    `tymeli-tasks-${todayStr}.json`,
    'application/json;charset=utf-8'
  )
}

const exportOptions = [
  { label: 'TXT Task Summary', desc: 'Stats overview', action: exportTxt },
  { label: 'CSV Task Details', desc: 'Spreadsheet data', action: exportCsv },
  { label: 'JSON Data Backup', desc: 'Full data', action: exportJson }
]

const closeExportMenu = (e) => {
  if (!e.target.closest('.export-wrap')) {
    showExportMenu.value = false
    document.removeEventListener('click', closeExportMenu)
  }
}

const toggleExportMenu = () => {
  showExportMenu.value = !showExportMenu.value
  if (showExportMenu.value) {
    document.addEventListener('click', closeExportMenu)
  } else {
    document.removeEventListener('click', closeExportMenu)
  }
}

const handleExport = (opt) => {
  showExportMenu.value = false
  document.removeEventListener('click', closeExportMenu)
  opt.action()
}

const goPomodoro = () => {
  showReminders.value = false
  router.push('/pomodoro')
}
</script>

<template>
  <header class="top-bar">
    <div class="top-bar-brand">
      <svg class="brand-icon" viewBox="0 0 24 24" fill="none">
        <circle cx="8" cy="8" r="3.5" fill="#10b981" />
        <circle cx="16" cy="8" r="3.5" fill="#34d399" />
        <circle cx="8" cy="16" r="3.5" fill="#059669" />
        <circle cx="16" cy="16" r="3.5" fill="#6ee7b7" />
      </svg>
      <span class="brand-title">Tymeli</span>
    </div>

    <div class="search-pill top-bar-search">
      <span class="search-icon"><Search :size="16" /></span>
      <input v-model="keyword" type="text" placeholder="Search tasks" @keyup.enter="searchTask" />
    </div>

    <div class="top-bar-actions">
      <div class="export-wrap">
        <button
          type="button"
          class="export-btn"
          :class="{ open: showExportMenu }"
          @click="toggleExportMenu"
        >
          <Download :size="15" />
          <span>Export Tasks</span>
          <ChevronDown class="caret" :size="14" />
        </button>
        <Transition name="content-swap">
          <div v-if="showExportMenu" class="export-menu card">
            <button
              v-for="opt in exportOptions"
              :key="opt.label"
              type="button"
              class="export-menu-item"
              @click="handleExport(opt)"
            >
              <span>{{ opt.label }}</span>
              <span class="export-item-desc">{{ opt.desc }}</span>
            </button>
          </div>
        </Transition>
      </div>

      <button type="button" class="icon-btn" title="Focus timer" @click="goPomodoro">
        <Timer :size="18" />
      </button>

      <div class="bell-wrap">
        <button
          type="button"
          class="icon-btn"
          title="Task reminders"
          @click="showReminders = !showReminders"
        >
          <Bell :size="18" />
          <span v-if="reminderCount > 0" class="bell-dot">{{ reminderCount }}</span>
        </button>
        <Transition name="content-swap">
          <div v-if="showReminders" class="bell-pop card">
            <div class="bell-pop-head">Task Reminders</div>
            <div v-if="reminderCount === 0" class="bell-pop-empty">
              No reminders to handle. Keep it up!
            </div>
            <div v-for="t in overdueTasks" :key="'o' + t.id" class="bell-item">
              <span class="bell-tag danger">Overdue</span>
              <span class="bell-name">{{ t.name }}</span>
            </div>
            <div v-for="t in todayTasks" :key="'t' + t.id" class="bell-item">
              <span class="bell-tag">Due Today</span>
              <span class="bell-name">{{ t.name }}</span>
            </div>
          </div>
        </Transition>
      </div>

      <div class="avatar" title="Tymeli User">T</div>
    </div>
  </header>
</template>
