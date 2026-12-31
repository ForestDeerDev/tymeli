<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { useTasks } from '../composables/useTasks'
import { Minus, Plus } from 'lucide-vue-next'

const { tasks } = useTasks()

const focusTasks = computed(() => tasks.value.filter((t) => !t.finished))
const selectedTaskId = ref(focusTasks.value[0]?.id ?? null)

const minutes = ref(30)
const secondsLeft = ref(30 * 60)
const running = ref(false)
let timer = null

const displayTime = computed(() => {
  const m = Math.floor(secondsLeft.value / 60)
  const s = secondsLeft.value % 60
  if (!running.value && s === 0) return `${minutes.value} mins`
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const changeMinutes = (delta) => {
  if (running.value) return
  const next = Math.min(90, Math.max(5, minutes.value + delta))
  minutes.value = next
  secondsLeft.value = next * 60
}

const toggle = () => {
  if (running.value) {
    clearInterval(timer)
    running.value = false
    return
  }
  running.value = true
  timer = setInterval(() => {
    if (secondsLeft.value > 0) {
      secondsLeft.value--
    } else {
      clearInterval(timer)
      running.value = false
      secondsLeft.value = minutes.value * 60
    }
  }, 1000)
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="focus-widget">
    <div class="focus-head">
      <h3>Pomodoro</h3>
      <select v-model="selectedTaskId" class="focus-task-select">
        <option :value="null" disabled>Select a focus task</option>
        <option v-for="task in focusTasks" :key="task.id" :value="task.id">
          {{ task.name }}
        </option>
      </select>
    </div>

    <div class="focus-dial">
      <button class="dial-btn" :disabled="running" @click="changeMinutes(-5)">
        <Minus :size="14" />
      </button>
      <span class="dial-text">{{ displayTime }}</span>
      <button class="dial-btn" :disabled="running" @click="changeMinutes(5)">
        <Plus :size="14" />
      </button>
    </div>

    <button class="focus-start" @click="toggle">
      <svg v-if="!running" class="focus-start-icon" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="8" fill="#7BC96F" />
        <path
          d="M6.4 5.1v5.8c0 .5.56.8.98.53l4.3-2.9a.63.63 0 0 0 0-1.06l-4.3-2.9a.63.63 0 0 0-.98.53Z"
          fill="#fff"
        />
      </svg>
      {{ running ? 'Pause' : 'Start' }}
    </button>
  </div>
</template>

<style scoped>
.focus-task-select {
  margin-top: 6px;
  max-width: 220px;
  padding: 4px 8px;
  font-size: 12px;
  color: #064e3b;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  outline: none;
  cursor: pointer;
}

.focus-task-select:focus {
  border-color: #047857;
}
</style>
