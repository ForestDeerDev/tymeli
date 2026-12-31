<script setup>
import { computed } from 'vue'
import { useTasks } from '../composables/useTasks'
import { CATEGORY_GRADIENTS, FALLBACK_GRADIENT, CATEGORY_ICONS } from '../constants/categories'

const catIcon = (name) => CATEGORY_ICONS[name] || null
import { Clock, Play, Check, Undo2 } from 'lucide-vue-next'

const emit = defineEmits(['new-task'])

const { tasks, toggleFinish, updateTask } = useTasks()

const columns = [
  { key: 'todo', label: 'To Do', en: 'TODO', accent: '#94a3b8' },
  { key: 'doing', label: 'In Progress', en: 'DOING', accent: '#f59e0b' },
  { key: 'done', label: 'Done', en: 'DONE', accent: '#10b981' }
]

const stageLabel = { todo: 'Not Started', doing: 'In Progress', done: 'Completed' }
const stageProgress = { todo: 0, doing: 50, done: 100 }

// finished takes precedence over stage; legacy tasks without stage fall back to todo
const stageOf = (task) => {
  if (task.finished) return 'done'
  if (task.stage === 'doing') return 'doing'
  return 'todo'
}

const groups = computed(() => {
  const bucket = { todo: [], doing: [], done: [] }
  for (const t of tasks.value) bucket[stageOf(t)].push(t)
  return columns.map((c) => ({ ...c, list: bucket[c.key] }))
})

const coverBg = (task) => {
  const [a, b] = CATEGORY_GRADIENTS[task.category] || FALLBACK_GRADIENT
  return `linear-gradient(135deg, ${a}, ${b})`
}

const pad2 = (n) => String(n).padStart(2, '0')
const todayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

const isOverdue = (task) =>
  !task.finished && task.deadline && task.deadline !== 'No deadline' && task.deadline < todayKey()

const startTask = (task) => updateTask({ ...task, stage: 'doing' })
const backToTodo = (task) => updateTask({ ...task, stage: 'todo' })
const finishTask = (task) => toggleFinish(task.id)
const reopenTask = (task) => updateTask({ ...task, finished: false, stage: 'todo' })
</script>

<template>
  <div class="kanban-board">
    <section
      v-for="col in groups"
      :key="col.key"
      class="kanban-col"
      :style="{ '--col-accent': col.accent }"
    >
      <header class="kanban-col-head">
        <span class="kanban-col-dot"></span>
        <div class="kanban-col-title">
          <strong>{{ col.label }}</strong>
          <span>{{ col.en }}</span>
        </div>
        <span class="kanban-col-count">{{ col.list.length }}</span>
        <button type="button" class="kanban-add" title="New task" @click="emit('new-task')">
          +
        </button>
      </header>

      <TransitionGroup name="content-swap" tag="div" class="kanban-cards">
        <article v-for="task in col.list" :key="task.id" class="kanban-card">
          <div class="kanban-cover" :style="{ background: coverBg(task) }">
            <span class="kanban-cover-tag">
              <component :is="catIcon(task.category)" v-if="catIcon(task.category)" :size="12" />
              {{ task.category }}
            </span>
            <span class="kanban-cover-tag">{{ stageLabel[stageOf(task)] }}</span>
          </div>
          <h4 class="kanban-card-title">{{ task.name }}</h4>
          <p class="kanban-card-remark">{{ task.remark }}</p>

          <div class="kanban-progress">
            <div class="kanban-progress-track">
              <div
                class="kanban-progress-fill"
                :class="'p-' + stageOf(task)"
                :style="{ width: stageProgress[stageOf(task)] + '%' }"
              ></div>
            </div>
            <span class="kanban-progress-num">{{ stageProgress[stageOf(task)] }}%</span>
          </div>

          <div class="kanban-meta">
            <span class="kanban-chip" :class="'pri-' + task.priority">{{ task.priority }}</span>
            <span class="kanban-chip" :class="{ overdue: isOverdue(task) }"
              ><Clock :size="13" /> {{ task.deadline }}</span
            >
          </div>

          <div class="kanban-actions">
            <template v-if="stageOf(task) === 'todo'">
              <button class="kanban-btn" @click="startTask(task)"><Play :size="13" /> Start</button>
              <button class="kanban-btn ok" @click="finishTask(task)">
                <Check :size="13" /> Complete
              </button>
            </template>
            <template v-else-if="stageOf(task) === 'doing'">
              <button class="kanban-btn ghost" @click="backToTodo(task)">
                <Undo2 :size="13" /> Move to To Do
              </button>
              <button class="kanban-btn ok" @click="finishTask(task)">
                <Check :size="13" /> Complete
              </button>
            </template>
            <template v-else>
              <button class="kanban-btn ghost" @click="reopenTask(task)">
                <Undo2 :size="13" /> Reopen
              </button>
            </template>
          </div>
        </article>
      </TransitionGroup>

      <p v-if="col.list.length === 0" class="kanban-empty">No tasks</p>
    </section>
  </div>
</template>
