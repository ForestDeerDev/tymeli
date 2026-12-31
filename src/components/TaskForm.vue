<script setup>
import { reactive, ref, computed, nextTick, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { CalendarClock, Clock, Timer, Send, Plus, ChevronDown, Folder } from 'lucide-vue-next'
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_ICONS } from '../constants/categories'
import { useWorkspaces } from '../composables/useWorkspaces'

const props = defineProps({
  defaultWorkspace: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['add-task'])
const router = useRouter()

const { workspaces, workspaceById } = useWorkspaces()

const startPomodoro = () => {
  router.push('/pomodoro')
}

const form = reactive({
  name: '',
  category: 'Study',
  priority: 'Medium',
  deadline: '',
  startTime: '',
  endTime: '',
  remark: '',
  workspaceId: props.defaultWorkspace || ''
})

const selectedWs = computed(() => (form.workspaceId ? workspaceById(form.workspaceId) : null))

const errorTip = ref('')
const dateInput = ref(null)

const categoryOpen = ref(false)

const closeCategory = (e) => {
  if (!e.target.closest('.pill-category')) {
    categoryOpen.value = false
    document.removeEventListener('click', closeCategory)
  }
}

const openCategory = () => {
  categoryOpen.value = true
  document.addEventListener('click', closeCategory)
}

const selectCategory = (name) => {
  form.category = name
  categoryOpen.value = false
  document.removeEventListener('click', closeCategory)
}

const wsOpen = ref(false)

const closeWs = (e) => {
  if (!e.target.closest('.pill-workspace')) {
    wsOpen.value = false
    document.removeEventListener('click', closeWs)
  }
}

const openWs = () => {
  wsOpen.value = true
  document.addEventListener('click', closeWs)
}

const selectWs = (id) => {
  form.workspaceId = id
  wsOpen.value = false
  document.removeEventListener('click', closeWs)
}

const openDatePicker = () => {
  try {
    dateInput.value?.showPicker?.()
  } catch {
    dateInput.value?.focus()
  }
}

const timeRange = computed(() =>
  form.startTime || form.endTime ? `${form.startTime || '--:--'} ~ ${form.endTime || '--:--'}` : ''
)

const timeRangeOpen = ref(false)
const startTimeInput = ref(null)

const closeTimeRange = (e) => {
  if (!e.target.closest('.pill-timerange')) {
    timeRangeOpen.value = false
    document.removeEventListener('click', closeTimeRange)
  }
}

const openTimeRange = () => {
  timeRangeOpen.value = true
  document.addEventListener('click', closeTimeRange)
  nextTick(() => {
    try {
      startTimeInput.value?.showPicker?.()
    } catch {
      startTimeInput.value?.focus()
    }
  })
}

onBeforeUnmount(() => {
  document.removeEventListener('click', closeTimeRange)
  document.removeEventListener('click', closeCategory)
  document.removeEventListener('click', closeWs)
})

const onSubmit = () => {
  if (!form.name) {
    errorTip.value = 'Please enter a task name first!'
    return
  }
  errorTip.value = ''

  emit('add-task', {
    id: Date.now(),
    name: form.name,
    category: form.category,
    priority: form.priority,
    deadline: form.deadline || 'No deadline',
    timeRange: timeRange.value || 'No time set',
    remark: form.remark || 'No remarks',
    workspaceId: form.workspaceId || null,
    finished: false
  })

  form.name = ''
  form.category = 'Study'
  form.priority = 'Medium'
  form.deadline = ''
  form.startTime = ''
  form.endTime = ''
  form.remark = ''
  form.workspaceId = props.defaultWorkspace || ''
  timeRangeOpen.value = false
}
</script>

<template>
  <div class="card quick-form-card">
    <Transition name="content-swap">
      <div v-if="errorTip" class="error-alert">{{ errorTip }}</div>
    </Transition>

    <form class="composer-form" @submit.prevent="onSubmit">
      <div class="composer-row">
        <div class="composer-top">
          <Plus class="plus-circle" :size="16" :stroke-width="1.8" />
          <input
            v-model.trim="form.name"
            type="text"
            class="composer-input"
            placeholder="Add a task for today"
            @input="errorTip = ''"
          />
          <button type="submit" class="send-circle-btn" title="Add task">
            <Send :size="16" :stroke-width="1.8" />
          </button>
        </div>

        <button type="button" class="pomo-start-btn" title="Start Pomodoro" @click="startPomodoro">
          <Timer :size="18" :stroke-width="1.8" />
        </button>
      </div>

      <div class="composer-pills">
        <div class="pill-item pill-category" :class="{ open: categoryOpen }">
          <button type="button" class="category-btn" @click="!categoryOpen && openCategory()">
            <component
              :is="CATEGORY_ICONS[form.category]"
              :size="16"
              :stroke-width="2"
              :style="{ color: CATEGORY_COLORS[form.category] }"
            />
            <span>{{ form.category }}</span>
            <ChevronDown class="category-caret" :size="12" :stroke-width="2" />
          </button>
          <Transition name="content-swap">
            <ul v-if="categoryOpen" class="category-menu">
              <li v-for="c in CATEGORIES" :key="c.name">
                <button
                  type="button"
                  class="category-option"
                  :class="{ active: c.name === form.category }"
                  @click="selectCategory(c.name)"
                >
                  <component
                    :is="c.icon"
                    :size="14"
                    :stroke-width="2"
                    :style="{ color: c.color }"
                  />
                  <span>{{ c.name }}</span>
                </button>
              </li>
            </ul>
          </Transition>
        </div>

        <div class="pill-item pill-workspace" :class="{ open: wsOpen }">
          <button type="button" class="category-btn" @click="!wsOpen && openWs()">
            <Folder
              :size="16"
              :stroke-width="2"
              :style="{ color: selectedWs ? selectedWs.color : '#94a3b8' }"
            />
            <span>{{ selectedWs ? selectedWs.name : 'Workspace' }}</span>
            <ChevronDown class="category-caret" :size="12" :stroke-width="2" />
          </button>
          <Transition name="content-swap">
            <ul v-if="wsOpen" class="category-menu">
              <li>
                <button
                  type="button"
                  class="category-option"
                  :class="{ active: !form.workspaceId }"
                  @click="selectWs('')"
                >
                  <span class="ws-pill-dot" style="background: #cbd5e1"></span>
                  <span>No workspace</span>
                </button>
              </li>
              <li v-for="ws in workspaces" :key="ws.id">
                <button
                  type="button"
                  class="category-option"
                  :class="{ active: ws.id === form.workspaceId }"
                  @click="selectWs(ws.id)"
                >
                  <span class="ws-pill-dot" :style="{ background: ws.color }"></span>
                  <span>{{ ws.name }}</span>
                </button>
              </li>
              <li v-if="workspaces.length === 0">
                <button type="button" class="category-option ws-option-empty" disabled>
                  No workspaces yet. Create one in the sidebar.
                </button>
              </li>
            </ul>
          </Transition>
        </div>

        <div class="pill-item">
          <label v-for="p in ['High', 'Medium', 'Low']" :key="p" class="radio-pill">
            <input v-model="form.priority" type="radio" :value="p" />
            <span :class="'pri-' + p">{{ p }}</span>
          </label>
        </div>

        <div
          class="pill-item pill-deadline"
          :title="form.deadline ? 'Due: ' + form.deadline : 'Deadline'"
          @click="openDatePicker"
        >
          <CalendarClock class="deadline-icon" :size="23" :stroke-width="1.6" />
          <span v-if="form.deadline" class="deadline-text">{{ form.deadline }}</span>
          <input ref="dateInput" v-model="form.deadline" type="date" class="pill-date" />
        </div>

        <div
          class="pill-item pill-timerange"
          :title="timeRange || 'Select time range'"
          @click="!timeRangeOpen && openTimeRange()"
        >
          <Clock class="timerange-icon" :size="23" :stroke-width="1.6" />
          <template v-if="timeRangeOpen">
            <input
              ref="startTimeInput"
              v-model="form.startTime"
              type="time"
              class="pill-time"
              title="Start time"
            />
            <span class="range-sep">~</span>
            <input v-model="form.endTime" type="time" class="pill-time" title="End time" />
          </template>
          <span v-else-if="timeRange" class="timerange-text">{{ timeRange }}</span>
        </div>

        <div class="pill-item pill-remark">
          <textarea v-model.trim="form.remark" rows="1" placeholder="Notes"></textarea>
        </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
.pomo-start-btn {
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid var(--qf-line);
  background: #ecfdf5;
  color: #047857;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background 0.15s ease,
    transform 0.15s ease;
}

.pomo-start-btn svg {
  width: 18px;
  height: 18px;
  display: block;
}

.pomo-start-btn:hover {
  background: #d1fae5;
}

.pomo-start-btn:active {
  transform: scale(0.97);
}

.pill-category {
  position: relative;
  padding: 0;
}

.pill-workspace {
  position: relative;
  padding: 0;
}

.ws-pill-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.ws-option-empty {
  color: #94a3b8;
  cursor: default;
}

.category-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: none;
  background: transparent;
  font-size: 13px;
  font-family: inherit;
  color: var(--qf-ink);
  cursor: pointer;
}

.category-caret {
  color: var(--qf-ink-3);
  transition: transform 0.15s ease;
}

.pill-category.open .category-caret {
  transform: rotate(180deg);
}

.category-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  min-width: 120px;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: #ffffff;
  border: 1px solid var(--qf-line);
  border-radius: 10px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
  z-index: 40;
}

.category-option {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  padding: 6px 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  font-size: 13px;
  font-family: inherit;
  color: var(--qf-ink-2);
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.12s ease;
}

.category-option:hover {
  background: #f0f0ea;
}

.category-option.active {
  background: #f0f0ea;
  color: var(--qf-ink);
  font-weight: 600;
}

.radio-pill span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--qf-ink-3);
  transition:
    background 0.15s ease,
    color 0.15s ease,
    box-shadow 0.15s ease;
}

.radio-pill span::before {
  content: '';
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.radio-pill span.pri-High::before {
  background: #ef4444;
}

.radio-pill span.pri-Medium::before {
  background: #eab308;
}

.radio-pill span.pri-Low::before {
  background: #3b82f6;
}

.radio-pill:hover span {
  background: #f0f0ea;
  color: var(--qf-ink-2);
}

.radio-pill input:checked + span {
  font-weight: 600;
}

.radio-pill input:checked + span.pri-High {
  background: #fee2e2;
  color: #b91c1c;
  box-shadow: inset 0 0 0 1px #fecaca;
}

.radio-pill input:checked + span.pri-Medium {
  background: #fef9c3;
  color: #a16207;
  box-shadow: inset 0 0 0 1px #fef08a;
}

.radio-pill input:checked + span.pri-Low {
  background: #dbeafe;
  color: #2563eb;
  box-shadow: inset 0 0 0 1px #bfdbfe;
}
</style>
