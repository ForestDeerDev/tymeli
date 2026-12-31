<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { useTasks } from '../composables/useTasks'
import { usePomodoro } from '../composables/usePomodoro'
import CategoryPie from '../components/CategoryPie.vue'
import HourlyBars from '../components/HourlyBars.vue'
import TrendCurve from '../components/TrendCurve.vue'
import WeekBars from '../components/WeekBars.vue'
import TaskRankBars from '../components/TaskRankBars.vue'
import { X, RotateCcw, ChevronDown, Clock3, Target, Flame } from 'lucide-vue-next'

const MODES = {
  focus: { label: 'Focus', minutes: 25, color: '#C77D50' },
  short: { label: 'Short Break', minutes: 5, color: '#8D9B83' },
  long: { label: 'Long Break', minutes: 15, color: '#8799A8' }
}

const { tasks } = useTasks()

const {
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
} = usePomodoro()

const mode = ref('focus')
const secondsLeft = ref(MODES.focus.minutes * 60)
const totalSeconds = ref(MODES.focus.minutes * 60)
const running = ref(false)
const focusCount = ref(0)
const selectedTaskId = ref('')

let timer = null

const currentMode = computed(() => MODES[mode.value])

const displayTime = computed(() => {
  const m = Math.floor(secondsLeft.value / 60)
  const s = secondsLeft.value % 60

  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const selectedTask = computed(() => tasks.value.find((t) => t.id === selectedTaskId.value) || null)

const progress = computed(() => {
  if (!totalSeconds.value) return 0

  return Math.min(
    100,
    Math.max(0, ((totalSeconds.value - secondsLeft.value) / totalSeconds.value) * 100)
  )
})

const stopTimer = () => {
  if (timer) clearInterval(timer)

  timer = null
  running.value = false
}

const switchMode = (key) => {
  if (!MODES[key]) return

  stopTimer()

  mode.value = key
  totalSeconds.value = MODES[key].minutes * 60
  secondsLeft.value = totalSeconds.value
}

const toggle = () => {
  if (running.value) {
    stopTimer()
    return
  }

  running.value = true

  timer = setInterval(() => {
    if (secondsLeft.value > 0) {
      secondsLeft.value--
    } else {
      stopTimer()

      if (mode.value === 'focus') {
        const task = selectedTask.value

        addRecord({
          taskId: task ? task.id : null,
          taskName: task ? task.name : 'Free focus',
          category: task ? task.category : '—',
          minutes: MODES.focus.minutes
        })

        focusCount.value++

        switchMode(focusCount.value % 4 === 0 ? 'long' : 'short')
      } else {
        switchMode('focus')
      }
    }
  }, 1000)
}

const reset = () => {
  stopTimer()
  secondsLeft.value = totalSeconds.value
}

onUnmounted(stopTimer)

const recentRecords = computed(() => records.value.slice(0, 10))

const DAILY_GOAL = 8

const todayProgress = computed(() =>
  Math.min(100, Math.round((todayPomodoros.value / DAILY_GOAL) * 100))
)

// Today may have no record yet; the streak can still continue from yesterday
const streakDays = computed(() => {
  const set = new Set(records.value.map((r) => r.date))

  const fmt = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

  let n = 0
  const d = new Date()

  if (!set.has(fmt(d))) d.setDate(d.getDate() - 1)

  while (set.has(fmt(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }

  return n
})
</script>

<template>
  <div class="pomodoro-page">
    <div class="pomo-stage">
      <section class="pomo-card" :style="{ '--accent': currentMode.color }">
        <header class="pomo-header">
          <div>
            <div class="eyebrow">TYMELI / FOCUS STUDIO</div>
            <h2 class="pomo-heading">Focus Time</h2>
          </div>

          <div class="session-count">
            <span class="count-number">
              {{ String(focusCount).padStart(2, '0') }}
            </span>
            <span class="count-label">SESSIONS</span>
          </div>
        </header>

        <div class="session-progress">
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: progress + '%' }"></div>
          </div>

          <div class="progress-info">
            <span>
              {{ running ? 'STAY IN THE MOMENT' : 'READY WHEN YOU ARE' }}
            </span>
            <span>{{ Math.round(progress) }}%</span>
          </div>
        </div>

        <div class="timer-section">
          <div class="timer-label">
            <span class="timer-dot"></span>
            {{ currentMode.label }}
          </div>

          <div class="timer-display">
            {{ displayTime }}
          </div>

          <div class="timer-subtitle">
            {{ running ? 'Stay focused, enjoy the moment' : 'Bring your attention back to now' }}
          </div>
        </div>

        <div class="mode-section">
          <div class="section-caption">SESSION MODE</div>

          <div class="mode-tabs">
            <button
              v-for="(m, key) in MODES"
              :key="key"
              class="mode-tab"
              :class="{ active: mode === key }"
              :style="mode === key ? { '--mode-color': m.color } : {}"
              @click="switchMode(key)"
            >
              <span class="mode-name">{{ m.label }}</span>
              <span class="mode-duration">{{ m.minutes }}′</span>
            </button>
          </div>
        </div>

        <div class="task-section">
          <div class="section-caption">FOCUSING ON</div>

          <div class="task-select-wrap">
            <Clock3 :size="15" class="task-icon" />

            <select id="pomo-task" v-model="selectedTaskId" class="task-select">
              <option value="">Free focus (no task)</option>

              <option v-for="t in tasks" :key="t.id" :value="t.id">
                {{ t.finished ? '✓ ' : '' }}{{ t.name }} ({{ t.category }})
              </option>
            </select>

            <ChevronDown :size="15" class="select-arrow" />
          </div>

          <div
            v-if="mode === 'focus' && selectedTask"
            class="selected-task"
            :title="selectedTask.name"
          >
            {{ selectedTask.name }}
          </div>
        </div>

        <div class="pomo-actions">
          <button class="start-button" @click="toggle">
            <span class="start-icon">
              <span v-if="running" class="pause-symbol">
                <i></i>
                <i></i>
              </span>
              <span v-else class="play-symbol"></span>
            </span>

            {{
              running ? 'Pause Focus' : secondsLeft < totalSeconds ? 'Resume Focus' : 'Start Focus'
            }}
          </button>

          <button class="reset-button" title="Reset timer" @click="reset">
            <RotateCcw :size="16" />
          </button>
        </div>

        <footer class="pomo-footer">
          <span>MAKE TIME FOR WHAT MATTERS.</span>
          <span>TYMELI ©</span>
        </footer>
      </section>

      <aside class="pomo-side">
        <div class="stats-grid side-stats">
          <div class="stat-card">
            <span class="stat-index">01 / TODAY</span>
            <span class="stat-num">{{ todayPomodoros }}</span>
            <span class="stat-label">Today</span>
          </div>

          <div class="stat-card">
            <span class="stat-index">02 / TOTAL</span>
            <span class="stat-num">{{ totalPomodoros }}</span>
            <span class="stat-label">Total</span>
          </div>

          <div class="stat-card">
            <span class="stat-index">03 / TIME</span>
            <span class="stat-num">{{ totalMinutes }}</span>
            <span class="stat-label">Focus Minutes</span>
          </div>
        </div>

        <section class="pomo-panel goal-panel">
          <div class="panel-kicker">
            <Target :size="14" />
            DAILY OBJECTIVE
          </div>

          <div class="goal-row">
            <div>
              <h3 class="goal-title">Today's Goal</h3>
              <p class="goal-description">Every day, a step further than yesterday.</p>
            </div>

            <div class="goal-num">
              {{ todayPomodoros }}
              <span>/ {{ DAILY_GOAL }}</span>
            </div>
          </div>

          <div class="goal-track">
            <div class="goal-fill" :style="{ width: todayProgress + '%' }"></div>
          </div>

          <div class="goal-bottom">
            <span>{{ todayProgress }}% COMPLETED</span>
            <span>{{ Math.max(0, DAILY_GOAL - todayPomodoros) }} to go</span>
          </div>

          <div class="streak-info">
            <Flame :size="15" />
            <span>Focus streak</span>
            <b>{{ streakDays }}</b>
            <span>days</span>
          </div>
        </section>

        <section class="pomo-panel records-panel">
          <div class="panel-head-row">
            <div>
              <div class="panel-kicker">RECENT ACTIVITY</div>
              <h3>Focus Records</h3>
            </div>

            <button v-if="records.length" class="btn-clear" @click="clearRecords">
              Clear Records
            </button>
          </div>

          <ul v-if="recentRecords.length" class="record-list">
            <li v-for="(r, index) in recentRecords" :key="r.id" class="record-item">
              <span class="record-index">
                {{ String(index + 1).padStart(2, '0') }}
              </span>

              <div class="record-content">
                <span class="rec-task" :title="r.taskName">
                  {{ r.taskName }}
                </span>

                <span class="rec-time"> {{ r.date }} · {{ r.time }} </span>
              </div>

              <span class="rec-min">{{ r.minutes }}′</span>

              <button class="rec-del" title="Delete record" @click="removeRecord(r.id)">
                <X :size="14" />
              </button>
            </li>
          </ul>

          <div v-else class="empty-tip">
            <Clock3 :size="23" />
            <span>Finish a Pomodoro and it will show up here.</span>
          </div>

          <div class="records-footer">
            SHOWING {{ recentRecords.length }} / {{ records.length }} RECORDS
          </div>
        </section>
      </aside>
    </div>

    <div class="analytics-header">
      <div>
        <div class="eyebrow">YOUR PRODUCTIVITY / INSIGHTS</div>
        <h2>Focus Analytics</h2>
      </div>

      <span class="analytics-caption">DATA & REFLECTION</span>
    </div>

    <div class="charts-duo">
      <section class="pomo-panel chart-panel">
        <div class="chart-heading">
          <div>
            <span class="chart-index">01</span>
            <h3>Focus by Category</h3>
          </div>
          <span class="chart-caption">BY CATEGORY</span>
        </div>

        <CategoryPie :stats="categoryStats" />
      </section>

      <section class="pomo-panel chart-panel">
        <div class="chart-heading">
          <div>
            <span class="chart-index">02</span>
            <h3>Hourly Focus Activity</h3>
          </div>
          <span class="chart-caption">HOURLY ACTIVITY</span>
        </div>

        <HourlyBars :stats="hourlyStats" />
      </section>
    </div>

    <section class="pomo-panel chart-panel trend-panel">
      <div class="chart-heading">
        <div>
          <span class="chart-index">03</span>
          <h3>Focus Trend</h3>
        </div>
        <span class="chart-caption">LONG-TERM OVERVIEW</span>
      </div>

      <TrendCurve :month="monthTrend" :year="yearTrend" />
    </section>

    <div class="charts-duo">
      <section class="pomo-panel chart-panel">
        <div class="chart-heading">
          <div>
            <span class="chart-index">04</span>
            <h3>Last 7 Days</h3>
          </div>
          <span class="chart-caption">WEEKLY ACTIVITY</span>
        </div>

        <WeekBars :stats="weekTrend" />
      </section>

      <section v-if="taskStats.length" class="pomo-panel chart-panel">
        <div class="chart-heading">
          <div>
            <span class="chart-index">05</span>
            <h3>Top Focused Tasks</h3>
          </div>
          <span class="chart-caption">TOP TASKS</span>
        </div>

        <TaskRankBars :stats="taskStats" />
      </section>
    </div>

    <footer class="page-footer">
      <span>TYMELI — MAKE EVERY MOMENT COUNT.</span>
      <span>FOCUS · REFLECT · GROW</span>
    </footer>
  </div>
</template>

<style scoped>
.pomodoro-page {
  --paper: #f7f5f0;
  --surface: #fffefb;
  --ink: #292b25;
  --muted: #9b998f;
  --line: #eae6de;
  --accent: #c77d50;
  --green: #8d9b83;

  width: 100%;
  box-sizing: border-box;

  padding: 1px 0 32px;
  color: var(--ink);
}

.pomodoro-page *,
.pomodoro-page *::before,
.pomodoro-page *::after {
  box-sizing: border-box;
}

.pomo-stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 15px;
  align-items: stretch;
}

.pomo-card {
  --accent: #c77d50;

  min-width: 0;
  width: 100%;
  margin: 0;
  padding: 23px 25px 15px;

  display: flex;
  flex-direction: column;
  justify-content: space-between;

  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 13px;

  box-shadow: 0 3px 15px rgba(44, 40, 30, 0.025);
}

.pomo-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.eyebrow {
  margin-bottom: 5px;
  color: #a7a194;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.pomo-heading {
  margin: 0;
  color: var(--ink);
  font-family: Georgia, 'Noto Serif SC', serif;
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.5px;
}

.session-count {
  display: flex;
  align-items: center;
  gap: 7px;
}

.count-number {
  color: var(--accent);
  font-family: Georgia, serif;
  font-size: 26px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.count-label {
  color: #aaa49a;
  font-size: 8px;
  letter-spacing: 1px;
}

.session-progress {
  margin-top: 18px;
}

.progress-track {
  width: 100%;
  height: 3px;
  overflow: hidden;
  border-radius: 5px;
  background: #eeeae3;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
  transition:
    width 0.8s linear,
    background 0.3s ease;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-top: 7px;

  color: #aaa49a;
  font-size: 9px;
  letter-spacing: 0.8px;
}

.timer-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0 18px;
}

.timer-label {
  display: flex;
  align-items: center;
  gap: 7px;

  color: var(--accent);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1.5px;
}

.timer-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  transition: background 0.3s ease;
}

.timer-display {
  margin-top: 4px;

  color: #292b25;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(52px, 6vw, 66px);
  font-weight: 400;
  line-height: 1.12;
  letter-spacing: -3px;
  font-variant-numeric: tabular-nums;
}

.timer-subtitle {
  margin-top: 7px;
  color: #aaa49a;
  font-size: 11px;
  letter-spacing: 0.8px;
}

.mode-section {
  margin-top: 2px;
}

.section-caption {
  margin-bottom: 9px;
  color: #a49d91;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.4px;
}

.mode-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
}

.mode-tab {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  padding: 10px 4px;

  border: 1px solid #ebe7df;
  border-radius: 6px;

  background: transparent;
  color: #89877f;

  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-tab:hover {
  border-color: var(--mode-color, #c77d50);
}

.mode-tab.active {
  border-color: var(--mode-color);
  background: color-mix(in srgb, var(--mode-color) 9%, transparent);
  color: var(--mode-color);
}

.mode-name {
  font-size: 11px;
  font-weight: 600;
}

.mode-duration {
  font-family: Georgia, serif;
  font-size: 12px;
}

.task-section {
  margin-top: 17px;
}

.task-select-wrap {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;

  min-width: 0;
  padding: 0 9px;

  border-bottom: 1px solid var(--line);
}

.task-icon {
  flex-shrink: 0;
  color: #a39d91;
}

.task-select {
  width: 100%;
  min-width: 0;
  height: 35px;
  padding: 0 23px 0 0;

  appearance: none;
  border: none;
  outline: none;

  background: transparent;
  color: #44453e;

  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
}

.task-select:focus {
  color: var(--accent);
}

.task-select option {
  background: white;
  color: #292b25;
}

.select-arrow {
  position: absolute;
  right: 8px;
  pointer-events: none;
  color: #aaa49a;
}

.selected-task {
  overflow: hidden;
  margin: 7px 0 0 9px;
  color: var(--accent);
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pomo-actions {
  display: flex;
  gap: 9px;
  margin-top: 17px;
}

.start-button {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 9px;

  min-height: 40px;

  border: none;
  border-radius: 6px;

  background: var(--accent);
  color: white;

  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;

  cursor: pointer;
  transition:
    filter 0.2s ease,
    transform 0.2s ease;
}

.start-button:hover {
  filter: brightness(1.06);
}

.start-button:active {
  transform: scale(0.985);
}

.start-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-symbol {
  width: 0;
  height: 0;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
  border-left: 8px solid white;
}

.pause-symbol {
  display: flex;
  gap: 3px;
}

.pause-symbol i {
  width: 3px;
  height: 11px;
  border-radius: 1px;
  background: white;
}

.reset-button {
  display: flex;
  width: 40px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  border: 1px solid var(--line);
  border-radius: 6px;

  background: transparent;
  color: #89877f;

  cursor: pointer;
  transition: all 0.2s ease;
}

.reset-button:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.pomo-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 15px;
  padding-top: 10px;

  border-top: 1px solid #efebe4;

  color: #b0aa9f;
  font-size: 8px;
  letter-spacing: 1px;
}

.pomo-side {
  min-width: 0;
  width: 100%;

  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pomo-side .pomo-panel {
  margin-top: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.stat-card {
  min-width: 0;
  padding: 13px 12px 12px;

  display: flex;
  flex-direction: column;
  gap: 5px;

  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 9px;

  transition: transform 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-index {
  color: #aaa49a;
  font-size: 8px;
  letter-spacing: 0.8px;
}

.stat-num {
  overflow: hidden;
  color: #383a32;
  font-family: Georgia, serif;
  font-size: clamp(21px, 2.4vw, 29px);
  font-weight: 500;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  text-overflow: ellipsis;
}

.stat-label {
  color: #99968c;
  font-size: 10px;
  white-space: nowrap;
}

.pomo-panel {
  min-width: 0;
  margin-top: 14px;
  padding: 17px 19px;

  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;

  box-shadow: 0 3px 15px rgba(44, 40, 30, 0.02);
}

.pomo-panel h3 {
  margin: 0;
  color: #34362f;
  font-size: 14px;
  font-weight: 600;
}

.goal-panel {
  padding: 15px 17px;
}

.panel-kicker {
  display: flex;
  align-items: center;
  gap: 6px;

  color: #a49d91;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.2px;
}

.goal-panel .panel-kicker {
  color: var(--accent);
}

.goal-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
}

.goal-title {
  font-family: Georgia, 'Noto Serif SC', serif;
  font-size: 16px;
  font-weight: 600;
}

.goal-description {
  margin: 4px 0 0;
  color: #aaa49a;
  font-size: 10px;
}

.goal-num {
  flex-shrink: 0;
  color: var(--accent);
  font-family: Georgia, serif;
  font-size: 27px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.goal-num span {
  color: #a9a398;
  font-family: inherit;
  font-size: 13px;
}

.goal-track {
  height: 5px;
  margin-top: 13px;
  overflow: hidden;

  border-radius: 10px;
  background: #eeeae3;
}

.goal-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #d8a17e, #c77d50);
  transition: width 0.4s ease;
}

.goal-bottom {
  display: flex;
  justify-content: space-between;
  margin-top: 7px;

  color: #aaa49a;
  font-size: 9px;
  letter-spacing: 0.4px;
}

.streak-info {
  display: flex;
  align-items: center;
  gap: 5px;

  margin-top: 13px;
  padding-top: 11px;

  border-top: 1px solid #f0ece5;

  color: #99968c;
  font-size: 11px;
}

.streak-info svg {
  color: #c78d62;
}

.streak-info b {
  color: #c77d50;
  font-family: Georgia, serif;
  font-size: 17px;
}

.records-panel {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 15px 17px 11px;
}

.panel-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.panel-head-row h3 {
  margin-top: 5px;
  font-family: Georgia, 'Noto Serif SC', serif;
  font-size: 16px;
}

.btn-clear {
  padding: 5px 9px;

  border: 1px solid #e9e2d8;
  border-radius: 4px;

  background: transparent;
  color: #a39a8d;

  font-family: inherit;
  font-size: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-clear:hover {
  border-color: #c77d50;
  color: #c77d50;
}

.record-list {
  flex: 1;
  max-height: 125px;
  overflow-y: auto;

  margin: 10px 0 0;
  padding: 0 4px 0 0;

  list-style: none;
}

.record-list::-webkit-scrollbar {
  width: 3px;
}

.record-list::-webkit-scrollbar-thumb {
  border-radius: 5px;
  background: #dcd6ca;
}

.record-item {
  display: flex;
  align-items: center;
  gap: 9px;

  min-width: 0;
  padding: 9px 0;

  border-bottom: 1px solid #f0ece5;
}

.record-index {
  flex-shrink: 0;
  color: #b6b0a5;
  font-family: Georgia, serif;
  font-size: 10px;
}

.record-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rec-task {
  overflow: hidden;
  color: #45463e;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rec-time {
  color: #aaa49a;
  font-size: 9px;
}

.rec-min {
  flex-shrink: 0;
  color: var(--accent);
  font-family: Georgia, serif;
  font-size: 13px;
}

.rec-del {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: 4px;
  border: none;

  background: transparent;
  color: #c7c1b7;

  cursor: pointer;
  transition: color 0.2s ease;
}

.rec-del:hover {
  color: #c66d5a;
}

.empty-tip {
  flex: 1;
  min-height: 65px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;

  color: #aaa49a;
  font-size: 10px;
  text-align: center;
}

.empty-tip svg {
  color: #c9c1b5;
}

.records-footer {
  margin-top: 7px;
  padding-top: 9px;

  border-top: 1px solid #f0ece5;

  color: #b2aca1;
  font-size: 8px;
  letter-spacing: 1px;
}

.analytics-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;

  margin-top: 30px;
  margin-bottom: 13px;
  padding-bottom: 11px;

  border-bottom: 1px solid var(--line);
}

.analytics-header h2 {
  margin: 0;
  color: #30322b;
  font-family: Georgia, 'Noto Serif SC', serif;
  font-size: 21px;
  font-weight: 600;
}

.analytics-caption {
  padding-bottom: 3px;
  color: #aaa49a;
  font-size: 8px;
  letter-spacing: 1.3px;
}

.charts-duo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
  margin-top: 13px;
}

.charts-duo .pomo-panel {
  margin-top: 0;
}

.chart-panel {
  min-width: 0;
  padding: 17px 19px;
}

.chart-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;

  margin-bottom: 15px;
  padding-bottom: 11px;

  border-bottom: 1px solid #f0ece5;
}

.chart-heading > div {
  display: flex;
  align-items: center;
  gap: 9px;
}

.chart-heading h3 {
  font-family: Georgia, 'Noto Serif SC', serif;
  font-size: 14px;
  font-weight: 600;
}

.chart-index {
  color: #c77d50;
  font-family: Georgia, serif;
  font-size: 12px;
}

.chart-caption {
  color: #b0aa9f;
  font-size: 8px;
  letter-spacing: 0.9px;
  white-space: nowrap;
}

.trend-panel {
  margin-top: 13px;
}

.page-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 22px;
  padding-top: 12px;

  border-top: 1px solid var(--line);

  color: #aaa49a;
  font-size: 8px;
  letter-spacing: 1.1px;
}

@media (max-width: 960px) {
  .pomo-stage {
    grid-template-columns: 1fr;
  }

  .pomo-card {
    min-height: 410px;
  }

  .pomo-side {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: stretch;
  }

  .side-stats {
    grid-column: 1 / -1;
  }

  .records-panel {
    min-height: 190px;
  }
}

@media (max-width: 720px) {
  .charts-duo {
    grid-template-columns: 1fr;
  }

  .pomo-side {
    grid-template-columns: 1fr;
  }

  .side-stats {
    grid-column: auto;
  }

  .analytics-header {
    margin-top: 23px;
  }
}

@media (max-width: 480px) {
  .pomo-card {
    min-height: 0;
    padding: 18px 16px 13px;
  }

  .timer-display {
    font-size: 54px;
  }

  .mode-tab {
    gap: 4px;
  }

  .mode-name {
    font-size: 10px;
  }

  .stat-card {
    padding: 12px 9px;
  }

  .stat-index {
    font-size: 7px;
  }

  .stat-label {
    font-size: 9px;
  }

  .chart-panel {
    padding: 15px;
  }

  .chart-caption {
    font-size: 7px;
  }

  .page-footer {
    gap: 10px;
    font-size: 7px;
  }
}

@media (prefers-color-scheme: dark) {
  .pomodoro-page {
    --paper: #20221f;
    --surface: #272923;
    --ink: #f0eee8;
    --muted: #aaa69c;
    --line: #3a3b34;
  }

  .pomo-card,
  .pomo-panel,
  .stat-card {
    background: var(--surface);
    border-color: var(--line);
  }

  .pomo-heading,
  .timer-display,
  .analytics-header h2,
  .pomo-panel h3,
  .stat-num,
  .goal-title {
    color: #f0eee8;
  }

  .task-select {
    color: #e3e0d8;
  }

  .task-select option {
    background: #272923;
    color: #f0eee8;
  }

  .mode-tab {
    border-color: #41423b;
    color: #aaa99f;
  }

  .mode-tab.active {
    color: var(--mode-color);
  }

  .progress-track,
  .goal-track {
    background: #3b3c35;
  }

  .task-select-wrap,
  .pomo-footer,
  .chart-heading,
  .record-item,
  .records-footer,
  .streak-info {
    border-color: #3a3b34;
  }

  .rec-task {
    color: #e3e0d8;
  }

  .reset-button,
  .btn-clear {
    border-color: #41423b;
    color: #aaa99f;
  }

  .timer-subtitle,
  .stat-label,
  .goal-description {
    color: #aaa69c;
  }

  .analytics-header,
  .page-footer {
    border-color: var(--line);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pomodoro-page *,
  .pomodoro-page *::before,
  .pomodoro-page *::after {
    transition-duration: 0.01ms !important;
  }
}
</style>
