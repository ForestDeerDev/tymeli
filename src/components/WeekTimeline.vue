<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated } from 'vue'
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  CircleDot,
  CalendarRange,
  AlertTriangle
} from 'lucide-vue-next'
import { CATEGORY_GRADIENTS, CATEGORY_COLORS, FALLBACK_GRADIENT } from '../constants/categories'

const props = defineProps({
  tasks: { type: Array, default: () => [] },
  anchor: { type: String, default: '' }
})
const emit = defineEmits(['update:anchor'])

const START_HOUR = 6
const END_HOUR = 24
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const WEEKDAYS_EN = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

const pad2 = (n) => String(n).padStart(2, '0')
const formatYMD = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
const fmtMin = (m) => `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`

const todayStr = computed(() => formatYMD(new Date()))

const startOfWeek = (dateStr) => {
  const d = new Date((dateStr || todayStr.value) + 'T00:00:00')
  const day = d.getDay()
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day))
  return d
}
const isoWeek = (d) => {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7))
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  return Math.ceil(((date - yearStart) / 86400000 + 1) / 7)
}
const weekRangeLabel = computed(() => {
  const mon = startOfWeek(props.anchor)
  return `${mon.getFullYear()} · WEEK ${isoWeek(mon)}`
})

const parseRange = (tr) => {
  const m = /^\s*(\d{1,2}):(\d{2})\s*[-~～]\s*(\d{1,2}):(\d{2})\s*$/.exec(tr || '')
  if (!m) return null
  let s = +m[1] * 60 + +m[2]
  let e = +m[3] * 60 + +m[4]
  const min = START_HOUR * 60
  const max = END_HOUR * 60
  // End <= start means the task crosses midnight; clamp it to [start, 24:00)
  if (e <= s) e = max
  s = Math.max(s, min)
  e = Math.min(e, max)
  return e > s ? { startMin: s, endMin: e } : null
}

const TOTAL_MIN = (END_HOUR - START_HOUR) * 60

const overlaps = (a, b) => a.startMin < b.endMin && b.startMin < a.endMin

// Lay out timed tasks for one day: union-find builds overlap groups, then greedy lanes split each group.
const layoutDay = (dayTasks) => {
  const blocks = []
  const unscheduled = []
  for (const t of dayTasks) {
    const r = parseRange(t.timeRange)
    if (!r) {
      unscheduled.push(t)
      continue
    }
    blocks.push({
      id: t.id,
      name: t.name,
      category: t.category,
      finished: t.finished,
      startMin: r.startMin,
      endMin: r.endMin,
      durationMin: r.endMin - r.startMin,
      timeLabel: `${fmtMin(r.startMin)} — ${fmtMin(r.endMin)}`
    })
  }

  const parent = blocks.map((_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  const union = (a, b) => {
    const ra = find(a),
      rb = find(b)
    if (ra !== rb) parent[ra] = rb
  }
  for (let i = 0; i < blocks.length; i++)
    for (let j = i + 1; j < blocks.length; j++) if (overlaps(blocks[i], blocks[j])) union(i, j)
  const groups = new Map()
  blocks.forEach((_, i) => {
    const root = find(i)
    if (!groups.has(root)) groups.set(root, [])
    groups.get(root).push(i)
  })

  groups.forEach((indices) => {
    indices.sort(
      (a, b) => blocks[a].startMin - blocks[b].startMin || blocks[a].endMin - blocks[b].endMin
    )
    const laneEnds = []
    for (const i of indices) {
      const b = blocks[i]
      let lane = laneEnds.findIndex((end) => end <= b.startMin)
      if (lane === -1) {
        lane = laneEnds.length
        laneEnds.push(b.endMin)
      } else {
        laneEnds[lane] = b.endMin
      }
      b.lane = lane
    }
    const laneCount = laneEnds.length
    for (const i of indices) {
      blocks[i].laneCount = laneCount
      blocks[i].hasConflict = laneCount > 1
    }
  })

  for (const b of blocks) {
    b.topPct = ((b.startMin - START_HOUR * 60) / TOTAL_MIN) * 100
    b.heightPct = (b.durationMin / TOTAL_MIN) * 100
    if (b.laneCount > 1) {
      b.leftPct = (b.lane / b.laneCount) * 100
      b.widthPct = 100 / b.laneCount
    } else {
      b.leftPct = 0
      b.widthPct = 100
    }
  }
  return { blocks, unscheduled }
}

const grad = (cat) => {
  const g = CATEGORY_GRADIENTS[cat] || FALLBACK_GRADIENT
  return `linear-gradient(135deg, ${g[0]}, ${g[1]})`
}

const weekDays = computed(() => {
  const mon = startOfWeek(props.anchor)
  const today = todayStr.value
  const days = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon)
    d.setDate(mon.getDate() + i)
    const dateStr = formatYMD(d)
    const dayTasks = props.tasks.filter((t) => t.deadline === dateStr)
    const { blocks, unscheduled } = layoutDay(dayTasks)
    const scheduledMin = blocks.reduce((s, b) => s + b.durationMin, 0)
    const finishedMin = blocks.filter((b) => b.finished).reduce((s, b) => s + b.durationMin, 0)
    const conflictCount = blocks.filter((b) => b.hasConflict).length
    days.push({
      date: d,
      dateStr,
      weekday: WEEKDAYS[i],
      weekdayEn: WEEKDAYS_EN[i],
      dayNum: d.getDate(),
      isToday: dateStr === today,
      isWeekend: i >= 5,
      blocks,
      unscheduled,
      count: dayTasks.length,
      finished: dayTasks.filter((t) => t.finished).length,
      scheduledMin,
      finishedMin,
      conflictCount
    })
  }
  return days
})

const hourLabels = computed(() =>
  Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i)
)
// Exclude 23:30 because it sits on the bottom edge of the axis
const halfHourLabels = computed(() => hourLabels.value.slice(0, -1))

const nowTop = computed(() => {
  const n = new Date()
  const m = n.getHours() * 60 + n.getMinutes()
  if (m < START_HOUR * 60 || m > END_HOUR * 60) return -1
  return ((m - START_HOUR * 60) / ((END_HOUR - START_HOUR) * 60)) * 100
})

const nowBand = computed(() => {
  const n = new Date()
  const m = n.getHours() * 60 + n.getMinutes()
  if (m < START_HOUR * 60 || m >= END_HOUR * 60) return null
  const hourStart = Math.floor(m / 60) * 60
  const total = (END_HOUR - START_HOUR) * 60
  return {
    top: ((hourStart - START_HOUR * 60) / total) * 100,
    height: (60 / total) * 100
  }
})

const weekStats = computed(() => {
  const days = weekDays.value
  const total = days.reduce((s, d) => s + d.count, 0)
  const done = days.reduce((s, d) => s + d.finished, 0)
  const plannedMin = days.reduce((s, d) => s + d.scheduledMin, 0)
  const finishedMin = days.reduce((s, d) => s + d.finishedMin, 0)
  const utilRate = plannedMin > 0 ? Math.round((finishedMin / plannedMin) * 100) : 0
  // Count of tasks involved in conflicts, not conflicting pairs
  const conflicts = days.reduce((s, d) => s + d.conflictCount, 0)
  return {
    total,
    done,
    pending: total - done,
    plannedHours: (plannedMin / 60).toFixed(1),
    finishedHours: (finishedMin / 60).toFixed(1),
    utilRate,
    conflicts
  }
})

const blockStyle = (b) => ({
  top: b.topPct + '%',
  height: b.heightPct + '%',
  left: b.laneCount > 1 ? `calc(${b.leftPct}% + 1px)` : '0',
  width: b.laneCount > 1 ? `calc(${b.widthPct}% - 2px)` : '100%',
  background: grad(b.category),
  opacity: b.finished ? 0.55 : 1
})

const shiftWeek = (delta) => {
  const mon = startOfWeek(props.anchor)
  mon.setDate(mon.getDate() + delta * 7)
  emit('update:anchor', formatYMD(mon))
}
const goThisWeek = () => emit('update:anchor', todayStr.value)
const pickDay = (dateStr) => emit('update:anchor', dateStr)

// Progressively hide secondary lines by rendered height: <50px hides meta, <37px hides time
const densityMap = new Map()
let densityObserver = null
const applyDensity = (el) => {
  const h = el.getBoundingClientRect().height
  if (!h) return
  el.classList.toggle('no-meta', h < 50)
  el.classList.toggle('no-time', h < 37)
}
const setBlockRef = (el, id) => {
  if (el) {
    densityMap.set(id, el)
    if (densityObserver) densityObserver.observe(el)
    applyDensity(el)
  } else {
    const old = densityMap.get(id)
    if (old && densityObserver) densityObserver.unobserve(old)
    densityMap.delete(id)
  }
}
onMounted(() => {
  densityObserver = new ResizeObserver((entries) => {
    for (const entry of entries) applyDensity(entry.target)
  })
  densityMap.forEach((el) => densityObserver.observe(el))
})
onUpdated(() => {
  nextTick(() => densityMap.forEach(applyDensity))
})
onBeforeUnmount(() => {
  if (densityObserver) densityObserver.disconnect()
  densityObserver = null
  densityMap.clear()
})
</script>

<template>
  <div class="wt">
    <div class="wt-nav">
      <div class="wt-nav-left">
        <button class="wt-nav-btn" title="Previous week" @click="shiftWeek(-1)">
          <ChevronLeft :size="18" />
        </button>
        <button class="wt-nav-btn" title="Next week" @click="shiftWeek(1)">
          <ChevronRight :size="18" />
        </button>
        <button class="wt-this-week" @click="goThisWeek">This Week</button>
      </div>
      <div class="wt-nav-label"><CalendarRange :size="14" /> {{ weekRangeLabel }}</div>
    </div>

    <div class="wt-head">
      <div class="wt-gutter-head"></div>
      <div
        v-for="d in weekDays"
        :key="d.dateStr"
        class="wt-day-head"
        :class="{ today: d.isToday, weekend: d.isWeekend }"
        @click="pickDay(d.dateStr)"
      >
        <span class="wt-day-en">{{ d.weekdayEn }}</span>
        <span class="wt-day-num" :class="{ on: d.isToday }">{{ d.dayNum }}</span>
        <span class="wt-day-load">Scheduled {{ (d.scheduledMin / 60).toFixed(1) }}h</span>
      </div>
    </div>

    <div class="wt-body">
      <div class="wt-gutter">
        <span
          v-for="h in hourLabels"
          :key="h"
          class="wt-gutter-label"
          :style="{ gridRow: (h - START_HOUR) * 2 + 1 }"
          >{{ pad2(h) }}:00</span
        >
      </div>

      <div
        v-for="d in weekDays"
        :key="d.dateStr"
        class="wt-col"
        :class="{ today: d.isToday, weekend: d.isWeekend }"
      >
        <div class="wt-col-grid">
          <span
            v-for="h in hourLabels"
            :key="h"
            class="wt-hour-line"
            :style="{ gridRow: (h - START_HOUR) * 2 + 1 }"
          ></span>
          <span
            v-for="h in halfHourLabels"
            :key="'hh-' + h"
            class="wt-half-line"
            :style="{ gridRow: (h - START_HOUR) * 2 + 2 }"
          ></span>
          <div
            v-for="b in d.blocks"
            :key="b.id"
            :ref="(el) => setBlockRef(el, b.id)"
            class="wt-block"
            :class="{ done: b.finished, clash: b.hasConflict }"
            :style="blockStyle(b)"
            :title="`${b.timeLabel} · ${b.name}`"
          >
            <span class="wt-block-time">{{ b.timeLabel }}</span>
            <span class="wt-block-name">{{ b.name }}</span>
            <span class="wt-block-meta">{{ b.category }} · {{ b.durationMin }} min</span>
          </div>
          <div
            v-if="d.isToday && nowBand"
            class="wt-now-band"
            :style="{ top: nowBand.top + '%', height: nowBand.height + '%' }"
          ></div>
          <div v-if="d.isToday && nowTop >= 0" class="wt-now-line" :style="{ top: nowTop + '%' }">
            <span class="wt-now-dot"></span>
          </div>
        </div>
      </div>

      <div class="wt-unscheduled-gutter"></div>
      <template v-for="d in weekDays" :key="'u-' + d.dateStr">
        <div
          v-if="d.unscheduled.length"
          class="wt-unscheduled"
          :class="{ today: d.isToday, weekend: d.isWeekend }"
        >
          <span class="wt-unscheduled-tag">Unscheduled</span>
          <span
            v-for="t in d.unscheduled"
            :key="t.id"
            class="wt-unscheduled-chip"
            :style="{ borderColor: CATEGORY_COLORS[t.category] || '#94a3b8' }"
            >{{ t.name }}</span
          >
        </div>
        <div
          v-else
          class="wt-unscheduled-empty"
          :class="{ today: d.isToday, weekend: d.isWeekend }"
        ></div>
      </template>
    </div>

    <div class="wt-stats">
      <div class="wt-stat">
        <b>{{ weekStats.plannedHours }}h</b><span>Planned Time</span>
      </div>
      <div class="wt-stat green">
        <b>{{ weekStats.finishedHours }}h</b><span>Completed Time</span>
      </div>
      <div class="wt-stat">
        <b>{{ weekStats.utilRate }}%</b><span>Utilization</span>
      </div>
      <div class="wt-stat" :class="{ red: weekStats.conflicts > 0 }">
        <b>{{ weekStats.conflicts }}</b><span>Conflicts</span>
      </div>
      <div class="wt-stat-tip">
        <template v-if="weekStats.conflicts > 0">
          <AlertTriangle :size="14" /> {{ weekStats.conflicts }} time conflicts found, please adjust
          the schedule
        </template>
        <template v-else-if="weekStats.pending === 0">
          <CheckCircle2 :size="14" /> All {{ weekStats.total }} tasks this week are done
        </template>
        <template v-else>
          <CircleDot :size="14" /> {{ weekStats.total }} tasks this week, {{ weekStats.done }} done
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wt {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  flex: 1;
}

.wt-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.wt-nav-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.wt-nav-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #fff;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}
.wt-nav-btn:hover {
  background: #ecfdf5;
  color: #065f46;
}
.wt-this-week {
  background: #fff;
  color: #065f46;
  padding: 8px 16px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 13px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}
.wt-this-week:hover {
  background: #ecfdf5;
}
.wt-nav-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: #64748b;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.wt-head {
  display: grid;
  grid-template-columns: 52px repeat(7, 1fr);
  gap: 8px;
}
.wt-gutter-head {
  min-width: 0;
}
.wt-day-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 4px 12px;
  border-radius: 14px;
  cursor: pointer;
  transition: background 0.2s;
}
.wt-day-head:hover {
  background: #f8fafc;
}
.wt-day-head.today {
  background: #ecfdf5;
}
.wt-day-en {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #94a3b8;
}
.wt-day-num {
  font-size: 22px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1;
}
.wt-day-num.on {
  color: #059669;
}
.wt-day-load {
  font-size: 10.5px;
  color: #64748b;
}
.wt-day-head.weekend .wt-day-en,
.wt-day-head.weekend .wt-day-num {
  color: #94a3b8;
}

.wt-body {
  display: grid;
  grid-template-columns: 52px repeat(7, 1fr);
  grid-template-rows: 1fr auto;
  gap: 8px;
  flex: 1;
  min-height: 480px;
  align-items: stretch;
}
.wt-gutter {
  display: grid;
  grid-template-rows: repeat(36, 1fr);
  position: relative;
}
.wt-gutter-label {
  font-size: 10px;
  color: #94a3b8;
  margin-top: -6px;
  text-align: right;
  padding-right: 8px;
}

.wt-col {
  display: flex;
  flex-direction: column;
  border-radius: 14px 14px 0 0;
  background: #fff;
  border: 1px solid #eef2f7;
  border-bottom: none;
  overflow: hidden;
}
.wt-col.weekend {
  background: #fbfdff;
}
.wt-col.today {
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.12);
}
.wt-col.today .wt-col-grid {
  background: #fbfefc;
}

.wt-unscheduled-gutter {
  min-width: 0;
}
.wt-unscheduled,
.wt-unscheduled-empty {
  background: #fff;
  border: 1px solid #eef2f7;
  border-top: none;
  border-radius: 0 0 14px 14px;
}
.wt-unscheduled.weekend,
.wt-unscheduled-empty.weekend {
  background: #fbfdff;
}
.wt-unscheduled.today,
.wt-unscheduled-empty.today {
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.12);
}
.wt-unscheduled-empty {
  min-height: 1px;
}

.wt-col-grid {
  position: relative;
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-rows: repeat(36, 1fr);
  overflow: hidden;
}
.wt-hour-line {
  border-top: 1px solid #e2e8f0;
  height: 0;
}
.wt-hour-line:first-child {
  border-top: none;
}
.wt-half-line {
  border-top: 1px dashed #f1f5f9;
  height: 0;
}

.wt-block {
  position: absolute;
  box-sizing: border-box;
  border-radius: 8px;
  padding: 4px 6px;
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1px;
  overflow: hidden;
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.12);
  cursor: default;
  transition:
    transform 0.15s,
    box-shadow 0.15s,
    z-index 0s;
  min-height: 18px;
}
.wt-block:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.2);
  z-index: 3;
}
.wt-block.clash {
  outline: 2px dashed rgba(239, 68, 68, 0.8);
  outline-offset: -2px;
}
.wt-block.done .wt-block-name {
  text-decoration: line-through;
}
.wt-block-time,
.wt-block-name,
.wt-block-meta {
  flex-shrink: 0;
}
.wt-block-time {
  font-size: 9.5px;
  opacity: 0.92;
  font-weight: 600;
  white-space: nowrap;
}
.wt-block-name {
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.wt-block-meta {
  font-size: 9.5px;
  opacity: 0.85;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-block.no-meta .wt-block-meta {
  display: none;
}
.wt-block.no-time .wt-block-time {
  display: none;
}
.wt-block.no-time {
  padding-top: 3px;
  padding-bottom: 3px;
}

.wt-now-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 0;
  border-top: 2px solid #ef4444;
  z-index: 5;
  pointer-events: none;
}
.wt-now-band {
  position: absolute;
  left: 0;
  right: 0;
  background: rgba(16, 185, 129, 0.06);
  pointer-events: none;
  z-index: 0;
}
.wt-now-dot {
  position: absolute;
  left: -4px;
  top: -5px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.25);
}

.wt-unscheduled {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 6px 8px;
}
.wt-unscheduled-tag {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  align-self: center;
}
.wt-unscheduled-chip {
  font-size: 10.5px;
  color: #334155;
  background: #fff;
  border: 1px solid;
  border-radius: 999px;
  padding: 1px 8px;
  white-space: nowrap;
}

.wt-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #fff;
  border-radius: 16px;
  padding: 14px 20px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.03);
}
.wt-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 64px;
}
.wt-stat b {
  font-size: 24px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1;
}
.wt-stat span {
  font-size: 11.5px;
  color: #64748b;
}
.wt-stat.green b {
  color: #059669;
}
.wt-stat.amber b {
  color: #d97706;
}
.wt-stat.red b {
  color: #dc2626;
}
.wt-stat-tip {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: #475569;
}

.wt-gutter-label,
.wt-block-time,
.wt-stat b {
  font-variant-numeric: tabular-nums;
}

@media (max-width: 1024px) {
  .wt-body {
    grid-template-columns: 44px repeat(7, 1fr);
  }
  .wt-head {
    grid-template-columns: 44px repeat(7, 1fr);
  }
  .wt-block-meta {
    display: none;
  }
}
</style>
