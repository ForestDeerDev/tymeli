<script setup>
import { ref, computed } from 'vue'
import TaskForm from '../components/TaskForm.vue'
import TaskList from '../components/TaskList.vue'
import TaskStats from '../components/TaskStats.vue'
import CalendarWidget from '../components/CalendarWidget.vue'
import FocusTimer from '../components/FocusTimer.vue'
import { useTasks } from '../composables/useTasks'

const { tasks, addTask, toggleFinish, deleteTask, updateTask } = useTasks()

const pad2 = (n) => String(n).padStart(2, '0')
const todayStr = (() => {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
})()

const selectedDate = ref('')
const effectiveDate = computed(() => selectedDate.value || todayStr)
const isTodayView = computed(() => effectiveDate.value === todayStr)

const priorityWeight = { High: 0, Medium: 1, Low: 2 }
const byPriority = (a, b) =>
  (priorityWeight[a.priority] ?? 2) - (priorityWeight[b.priority] ?? 2) || b.id - a.id

const dateTasks = computed(() =>
  tasks.value.filter((t) => t.deadline === effectiveDate.value).sort(byPriority)
)

// Today's view also merges overdue unfinished tasks so they are not hidden
const overdueTasks = computed(() =>
  isTodayView.value
    ? tasks.value.filter((t) => !t.finished && t.deadline && t.deadline < todayStr).sort(byPriority)
    : []
)

const focusTasks = computed(() =>
  isTodayView.value ? [...overdueTasks.value, ...dateTasks.value] : dateTasks.value
)
const focusPending = computed(() => focusTasks.value.filter((t) => !t.finished).length)

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return 'Good Night'
  if (hour < 12) return 'Good Morning'
  if (hour < 18) return 'Good Afternoon'
  return 'Good Evening'
})

const listTitle = computed(() =>
  isTodayView.value ? "Today's Tasks" : `Task List for ${effectiveDate.value}`
)
const emptyTitle = computed(() =>
  isTodayView.value ? 'No tasks today' : `No tasks on ${effectiveDate.value}`
)
const emptySub = computed(() =>
  isTodayView.value
    ? 'No tasks scheduled today. Take a good rest, or plan new tasks via the task list on the left.'
    : 'No tasks scheduled for this day. Create one with the form below, or check all tasks in the task list.'
)

const upcomingTasks = computed(() =>
  tasks.value
    .filter((t) => !t.finished)
    .sort((a, b) => deadlineKey(a.deadline).localeCompare(deadlineKey(b.deadline)))
    .slice(0, 3)
)

// Tasks without a deadline sort last via a far-future sentinel date
const deadlineKey = (d) => (!d || d === 'No deadline' ? '9999-12-31' : d)
</script>

<template>
  <div class="dashboard-grid">
    <div class="center-column">
      <section class="welcome-banner">
        <div class="welcome-text">
          <h1>{{ greeting }}!</h1>
          <p>
            You have <strong>{{ focusPending }}</strong> tasks today
          </p>
        </div>

        <div class="up-next-box">
          <div class="up-next-head">Up next · Top priorities</div>
          <div v-if="upcomingTasks.length > 0">
            <div v-for="up in upcomingTasks" :key="up.id" class="up-item">
              <span class="up-line" :class="'line-' + up.priority"></span>
              <div>
                <div class="up-name">{{ up.name }}</div>
                <div class="up-meta">{{ up.timeRange }}</div>
              </div>
            </div>
          </div>
          <div v-else class="up-empty">All tasks for today are cleared</div>
        </div>
      </section>

      <TaskForm @add-task="addTask" />

      <Transition name="content-swap" mode="out-in">
        <TaskList
          :key="effectiveDate"
          :title="listTitle"
          :tasks="focusTasks"
          :hide-date="isTodayView"
          @toggle-finish="toggleFinish"
          @delete-task="deleteTask"
          @update-task="updateTask"
        >
          <template #empty>
            <p class="empty-title">{{ emptyTitle }}</p>
            <p class="empty-sub">{{ emptySub }}</p>
          </template>
        </TaskList>
      </Transition>
    </div>

    <aside class="right-column">
      <CalendarWidget v-model:selected-date="selectedDate" :tasks="tasks" />
      <FocusTimer />
      <TaskStats :tasks="tasks" />
    </aside>
  </div>
</template>
