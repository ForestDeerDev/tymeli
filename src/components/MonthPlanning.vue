<script setup>
import { ref, computed } from 'vue'
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  TrendingUp,
  CheckCircle2,
  ListTodo
} from 'lucide-vue-next'

const props = defineProps({ tasks: { type: Array, default: () => [] } })
const emit = defineEmits(['goto-day'])

const pad2 = (n) => String(n).padStart(2, '0')
const formatYMD = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`

const now = new Date()
const viewYear = ref(now.getFullYear())
const viewMonth = ref(now.getMonth())
const todayStr = formatYMD(now.getFullYear(), now.getMonth(), now.getDate())

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
]

const monthTitle = computed(() => `${MONTHS[viewMonth.value]} ${viewYear.value}`)

const taskMins = (t) => {
  const m = /^\s*(\d{1,2}):(\d{2})\s*[-~～]\s*(\d{1,2}):(\d{2})\s*$/.exec(t.timeRange || '')
  if (!m) return 0
  const mins = +m[3] * 60 + +m[4] - (+m[1] * 60 + +m[2])
  return mins > 0 ? mins : 0
}

const monthCells = computed(() => {
  const first = new Date(viewYear.value, viewMonth.value, 1)
  const firstWeekday = first.getDay()
  const leading = firstWeekday === 0 ? 6 : firstWeekday - 1
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < leading; i++) cells.push({ empty: true, key: `e${i}` })
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatYMD(viewYear.value, viewMonth.value, d)
    const dayTasks = props.tasks.filter((t) => t.deadline === dateStr)
    const count = dayTasks.length
    const finished = dayTasks.filter((t) => t.finished).length
    const mins = dayTasks.reduce((s, t) => s + taskMins(t), 0)
    const wd = new Date(viewYear.value, viewMonth.value, d).getDay()
    cells.push({
      empty: false,
      key: dateStr,
      day: d,
      dateStr,
      isToday: dateStr === todayStr,
      isWeekend: wd === 0 || wd === 6,
      count,
      finished,
      mins,
      density: count >= 5 ? 4 : count
    })
  }
  return cells
})

const monthStats = computed(() => {
  let total = 0,
    finished = 0,
    mins = 0
  let busiest = { day: 0, count: 0 }
  for (const c of monthCells.value) {
    if (c.empty) continue
    total += c.count
    finished += c.finished
    mins += c.mins
    if (c.count > busiest.count) busiest = { day: c.day, count: c.count }
  }
  return {
    total,
    finished,
    rate: total ? Math.round((finished / total) * 100) : 0,
    hours: (mins / 60).toFixed(1),
    busiest
  }
})

const spark = computed(() => {
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
  const arr = []
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatYMD(viewYear.value, viewMonth.value, d)
    const mins = props.tasks
      .filter((t) => t.deadline === dateStr)
      .reduce((s, t) => s + taskMins(t), 0)
    arr.push({ day: d, mins })
  }
  return arr
})
const sparkMax = computed(() => Math.max(1, ...spark.value.map((s) => s.mins)))
const sparkPath = computed(() => {
  const w = 100,
    h = 100,
    n = spark.value.length
  if (n < 2) return { line: '', area: '' }
  const pts = spark.value.map((s, i) => {
    const x = (i / (n - 1)) * w
    const y = h - (s.mins / sparkMax.value) * (h - 12) - 6
    return [x, y]
  })
  const line = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
    .join(' ')
  const area = `${line} L${w},${h} L0,${h} Z`
  return { line, area }
})

const prevMonth = () => {
  if (viewMonth.value === 0) {
    viewMonth.value = 11
    viewYear.value--
  } else viewMonth.value--
}
const nextMonth = () => {
  if (viewMonth.value === 11) {
    viewMonth.value = 0
    viewYear.value++
  } else viewMonth.value++
}
const goThisMonth = () => {
  viewYear.value = now.getFullYear()
  viewMonth.value = now.getMonth()
}
const pickDay = (dateStr) => emit('goto-day', dateStr)
</script>

<template>
  <div class="mp">
    <div class="mp-main">
      <div class="mp-head">
        <div class="mp-nav">
          <button class="mp-nav-btn" @click="prevMonth"><ChevronLeft :size="18" /></button>
          <strong>{{ monthTitle }}</strong>
          <button class="mp-nav-btn" @click="nextMonth"><ChevronRight :size="18" /></button>
        </div>
        <button class="mp-this" @click="goThisMonth">This Month</button>
      </div>

      <div class="mp-weekdays">
        <span v-for="w in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="w">{{ w }}</span>
      </div>
      <div class="mp-grid">
        <button
          v-for="c in monthCells"
          :key="c.key"
          type="button"
          class="mp-cell"
          :class="[
            c.empty ? 'empty' : `density-${c.density}`,
            { today: c.isToday, weekend: !c.empty && c.isWeekend }
          ]"
          :disabled="c.empty"
          @click="!c.empty && pickDay(c.dateStr)"
        >
          <template v-if="!c.empty">
            <span class="mp-cell-day" :class="{ done: c.count > 0 && c.finished === c.count }">{{
              c.day
            }}</span>
            <span v-if="c.count" class="mp-cell-count">{{ c.finished }}/{{ c.count }}</span>
            <div v-if="c.count" class="mp-cell-progress">
              <span
                class="mp-cell-progress-fill"
                :style="{ width: (c.finished / c.count) * 100 + '%' }"
              ></span>
            </div>
          </template>
        </button>
      </div>
      <p class="mp-hint">Click any day to jump to that week on the timeline</p>
    </div>

    <aside class="mp-side">
      <div class="mp-kpis">
        <div class="mp-kpi">
          <ListTodo :size="16" /><b>{{ monthStats.total }}</b
          ><span>Tasks This Month</span>
        </div>
        <div class="mp-kpi green">
          <CheckCircle2 :size="16" /><b>{{ monthStats.finished }}</b
          ><span>Completed</span>
        </div>
        <div class="mp-kpi">
          <b>{{ monthStats.rate }}%</b><span>Completion Rate</span>
        </div>
        <div class="mp-kpi amber">
          <Flame :size="16" /><b>{{ monthStats.busiest.day || '—' }}</b
          ><span>Busiest Day</span>
        </div>
      </div>

      <div class="mp-trend card">
        <div class="mp-trend-head">
          <span class="mp-trend-title"
            ><TrendingUp :size="14" /> Daily Planned Time This Month</span
          >
          <span class="mp-trend-total"
            >Total <strong>{{ monthStats.hours }}</strong> h</span
          >
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="mp-spark">
          <defs>
            <linearGradient id="mpFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#10b981" stop-opacity="0.35" />
              <stop offset="100%" stop-color="#10b981" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path v-if="sparkPath.area" :d="sparkPath.area" fill="url(#mpFill)" />
          <path
            v-if="sparkPath.line"
            :d="sparkPath.line"
            fill="none"
            stroke="#10b981"
            stroke-width="1.5"
            stroke-linejoin="round"
            vector-effect="non-scaling-stroke"
          />
        </svg>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.mp {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 18px;
  align-items: start;
  flex: 1;
  min-height: 0;
}
.mp-main {
  background: #fff;
  border-radius: 20px;
  padding: 20px 22px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.03);
}
.mp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.mp-nav {
  display: flex;
  align-items: center;
  gap: 10px;
}
.mp-nav strong {
  font-size: 17px;
  color: #0f172a;
}
.mp-nav-btn {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: #f1f5f9;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.mp-nav-btn:hover {
  background: #ecfdf5;
  color: #065f46;
}
.mp-this {
  background: #fff;
  color: #065f46;
  padding: 7px 14px;
  border-radius: 9px;
  font-weight: 600;
  font-size: 12.5px;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
}
.mp-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  font-size: 11px;
  color: #94a3b8;
  font-weight: 700;
  margin-bottom: 6px;
}
.mp-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}
.mp-cell {
  position: relative;
  aspect-ratio: 1 / 1;
  border-radius: 11px;
  background: #f8fafc;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  transition:
    transform 0.15s,
    box-shadow 0.15s;
}
.mp-cell:not(.empty):hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.1);
}
.mp-cell.empty {
  visibility: hidden;
}
.mp-cell.today {
  box-shadow: inset 0 0 0 2px #10b981;
}
.mp-cell.weekend {
  background: #f4f7fb;
}
.mp-cell.density-1 {
  background: #f0f5f2;
}
.mp-cell.density-2 {
  background: #dbe7e0;
}
.mp-cell.density-3 {
  background: #bcd0c4;
}
.mp-cell.density-4 {
  background: #95b5a1;
}
.mp-cell-day {
  transition: color 0.15s;
}
.mp-cell-day.done {
  color: #059669;
}
.mp-cell-count {
  position: absolute;
  top: 3px;
  right: 5px;
  font-size: 9px;
  font-weight: 700;
  color: #475569;
}
.mp-cell-progress {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 6px;
  height: 3px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
  overflow: hidden;
}
.mp-cell-progress-fill {
  display: block;
  height: 100%;
  background: #10b981;
  border-radius: 999px;
}
.mp-hint {
  text-align: center;
  font-size: 11.5px;
  color: #94a3b8;
  margin-top: 12px;
}

.mp-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.mp-kpis {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.mp-kpi {
  background: #fff;
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.03);
}
.mp-kpi svg {
  color: #0ea5e9;
}
.mp-kpi b {
  font-size: 24px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1;
}
.mp-kpi span {
  font-size: 11.5px;
  color: #64748b;
}
.mp-kpi.green svg {
  color: #059669;
}
.mp-kpi.green b {
  color: #059669;
}
.mp-kpi.amber svg {
  color: #d97706;
}
.mp-kpi.amber b {
  color: #d97706;
}

.mp-trend-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.mp-trend-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}
.mp-trend-total {
  font-size: 12px;
  color: #64748b;
}
.mp-trend-total strong {
  color: #059669;
}
.mp-spark {
  width: 100%;
  height: 90px;
  display: block;
}

@media (max-width: 1024px) {
  .mp {
    grid-template-columns: 1fr;
  }
}
</style>
