<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TaskFilter from '../components/TaskFilter.vue'
import TaskForm from '../components/TaskForm.vue'
import TaskCard from '../components/TaskCard.vue'
import KanbanBoard from '../components/KanbanBoard.vue'
import { useTasks } from '../composables/useTasks'
import { useWorkspaces } from '../composables/useWorkspaces'
import { List, Columns3, ChevronRight, ChevronDown, Plus, X } from 'lucide-vue-next'

const {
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
} = useTasks()

const { workspaceById } = useWorkspaces()

const pad2 = (n) => String(n).padStart(2, '0')
const formatYMD = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

const keyword = ref('')
const route = useRoute()
const router = useRouter()
const selectedCategory = ref('All')
const selectedWorkspaceId = ref('')

const syncKeywordFromRoute = () => {
  if (route.query.q !== undefined) keyword.value = String(route.query.q)
  if (route.query.cat !== undefined) selectedCategory.value = String(route.query.cat)
  selectedWorkspaceId.value = route.query.ws !== undefined ? String(route.query.ws) : ''
}
syncKeywordFromRoute()
watch(() => [route.query.q, route.query.cat, route.query.ws], syncKeywordFromRoute)

// Keep the URL in sync so the sidebar active state matches the filter
watch(selectedWorkspaceId, (val) => {
  const query = { ...route.query }
  if (val) query.ws = val
  else delete query.ws
  if ((query.ws ?? '') !== (route.query.ws ?? '')) {
    router.replace({ path: '/tasks', query })
  }
})

const activeWs = computed(() =>
  selectedWorkspaceId.value && selectedWorkspaceId.value !== '__none__'
    ? workspaceById(selectedWorkspaceId.value)
    : null
)

const selectedPriority = ref('All')
const sortBy = ref('deadline')
const showUnfinished = ref(true)
const showFinished = ref(true)
const showForm = ref(false)
const viewMode = ref('list')

const resultsKey = computed(
  () =>
    `${viewMode.value}|${selectedCategory.value}|${selectedWorkspaceId.value}|${route.query.q ?? ''}`
)

const deadlineKey = (d) => (!d || d === 'No deadline' ? '9999-12-31' : d)
const priorityWeight = { High: 0, Medium: 1, Low: 2 }

const filteredTasks = computed(() => {
  const list = tasks.value.filter((t) => {
    const matchKw = t.name.toLowerCase().includes(keyword.value.trim().toLowerCase())
    const matchCat = selectedCategory.value === 'All' || t.category === selectedCategory.value
    const matchWs =
      selectedWorkspaceId.value === '' ||
      (selectedWorkspaceId.value === '__none__'
        ? !t.workspaceId
        : t.workspaceId === selectedWorkspaceId.value)
    const matchPri = selectedPriority.value === 'All' || t.priority === selectedPriority.value
    const matchSt = (t.finished && showFinished.value) || (!t.finished && showUnfinished.value)
    return matchKw && matchCat && matchWs && matchPri && matchSt
  })

  const sorted = [...list]
  if (sortBy.value === 'deadline') {
    sorted.sort((a, b) => deadlineKey(a.deadline).localeCompare(deadlineKey(b.deadline)))
  } else if (sortBy.value === 'priority') {
    sorted.sort((a, b) => (priorityWeight[a.priority] ?? 2) - (priorityWeight[b.priority] ?? 2))
  } else {
    sorted.sort((a, b) => b.id - a.id)
  }
  return sorted
})

const today = formatYMD(new Date())
const weekEnd = (() => {
  const d = new Date()
  d.setDate(d.getDate() + 6)
  return formatYMD(d)
})()

const collapsed = reactive({
  overdue: false,
  today: false,
  week: false,
  later: false,
  nodate: false,
  done: false
})

const groups = computed(() => {
  const bucket = { overdue: [], today: [], week: [], later: [], nodate: [], done: [] }
  for (const t of filteredTasks.value) {
    if (t.finished) {
      bucket.done.push(t)
      continue
    }
    const d = t.deadline
    if (!d || d === 'No deadline') {
      bucket.nodate.push(t)
      continue
    }
    if (d < today) bucket.overdue.push(t)
    else if (d === today) bucket.today.push(t)
    else if (d <= weekEnd) bucket.week.push(t)
    else bucket.later.push(t)
  }

  const meta = [
    { key: 'overdue', label: 'Overdue', dot: 'dot-overdue' },
    { key: 'today', label: 'Today', dot: 'dot-today' },
    { key: 'week', label: 'This Week', dot: 'dot-week' },
    { key: 'later', label: 'Later', dot: 'dot-later' },
    { key: 'nodate', label: 'No Date', dot: 'dot-nodate' },
    { key: 'done', label: 'Completed', dot: 'dot-done' }
  ]
  return meta.map((m) => ({ ...m, list: bucket[m.key] })).filter((g) => g.list.length > 0)
})

const selectedIds = ref([])
const isSelecting = computed(() => selectedIds.value.length > 0)

const toggleSelect = (id) => {
  const idx = selectedIds.value.indexOf(id)
  if (idx === -1) selectedIds.value.push(id)
  else selectedIds.value.splice(idx, 1)
}

const selectAllVisible = () => {
  selectedIds.value = filteredTasks.value.map((t) => t.id)
}

const clearSelection = () => {
  selectedIds.value = []
}

const batchFinish = () => {
  setFinishedByIds([...selectedIds.value], true)
  clearSelection()
}

const batchDelete = () => {
  deleteByIds([...selectedIds.value])
  clearSelection()
}

const hasAnyTask = computed(() => tasks.value.length > 0)
</script>

<template>
  <div class="listview-page">
    <section class="listview-head">
      <div class="listview-head-text">
        <h1>Task List</h1>
        <p>
          Total {{ tasks.length }} tasks · <strong>{{ unfinishedCount }}</strong> to go, with
          filtering, sorting and batch actions
        </p>
        <div
          v-if="activeWs || selectedWorkspaceId === '__none__'"
          class="ws-filter-chip"
          :style="activeWs ? { '--ws-c': activeWs.color } : { '--ws-c': '#94a3b8' }"
        >
          {{ activeWs ? 'Workspace: ' + activeWs.name : 'Not in any workspace' }}
          <button
            type="button"
            class="ws-chip-clear"
            title="Clear workspace filter"
            @click="selectedWorkspaceId = ''"
          >
            <X :size="12" />
          </button>
        </div>
      </div>
      <div class="listview-head-actions">
        <div class="view-switch">
          <button type="button" :class="{ on: viewMode === 'list' }" @click="viewMode = 'list'">
            <List :size="14" /> List
          </button>
          <button type="button" :class="{ on: viewMode === 'kanban' }" @click="viewMode = 'kanban'">
            <Columns3 :size="14" /> Board
          </button>
        </div>
        <button type="button" class="btn-new-task" @click="showForm = !showForm">
          <Plus v-if="!showForm" :size="15" />
          <span>{{ showForm ? 'Hide Form' : 'New Task' }}</span>
        </button>
      </div>
    </section>

    <Transition name="content-swap">
      <TaskForm v-if="showForm" @add-task="addTask" />
    </Transition>

    <TaskFilter
      v-if="viewMode === 'list'"
      v-model:keyword="keyword"
      v-model:category="selectedCategory"
      v-model:workspace="selectedWorkspaceId"
      v-model:priority="selectedPriority"
      v-model:sort-by="sortBy"
      v-model:show-unfinished="showUnfinished"
      v-model:show-finished="showFinished"
      :has-finished="hasFinished"
      @clear-finished="clearFinished"
    />

    <Transition name="content-swap" mode="out-in">
      <div :key="resultsKey" class="list-results">
        <KanbanBoard v-if="viewMode === 'kanban'" @new-task="showForm = true" />

        <template v-if="viewMode === 'list' && filteredTasks.length > 0">
          <section v-for="g in groups" :key="g.key" class="group-section">
            <header class="group-head" @click="collapsed[g.key] = !collapsed[g.key]">
              <span class="group-dot" :class="g.dot"></span>
              <h3>{{ g.label }}</h3>
              <span class="group-count">{{ g.list.length }} items</span>
              <span class="group-caret">
                <ChevronDown v-if="!collapsed[g.key]" :size="15" />
                <ChevronRight v-else :size="15" />
              </span>
            </header>

            <TransitionGroup
              v-if="!collapsed[g.key]"
              name="content-swap"
              tag="div"
              class="task-stack"
            >
              <TaskCard
                v-for="item in g.list"
                :key="item.id"
                :task="item"
                selectable
                :selected="selectedIds.includes(item.id)"
                @toggle-finish="toggleFinish"
                @delete-task="deleteTask"
                @update-task="updateTask"
                @toggle-select="toggleSelect"
              />
            </TransitionGroup>
          </section>
        </template>

        <div v-else-if="viewMode === 'list' && !hasAnyTask" class="empty-card card listview-empty">
          <p class="empty-title">No tasks yet</p>
          <p class="empty-sub">Click the button below to create your first task.</p>
          <button type="button" class="btn-new-task" @click="showForm = true">
            <Plus :size="15" /> New Task
          </button>
        </div>

        <div v-else-if="viewMode === 'list'" class="empty-card card listview-empty">
          <p class="empty-title">No matching tasks</p>
          <p class="empty-sub">
            No tasks match the current filters. Try changing the search keyword, category,
            workspace, or status checkboxes.
          </p>
        </div>
      </div>
    </Transition>

    <Transition name="content-swap">
      <div v-if="isSelecting && viewMode === 'list'" class="batch-bar">
        <span class="batch-info">
          Selected <strong>{{ selectedIds.length }}</strong> items
        </span>
        <div class="batch-actions">
          <button class="batch-btn" @click="selectAllVisible">Select All</button>
          <button class="batch-btn" @click="batchFinish">Mark Done</button>
          <button class="batch-btn danger" @click="batchDelete">Delete Selected</button>
          <button class="batch-btn ghost" @click="clearSelection">Clear Selection</button>
        </div>
      </div>
    </Transition>
  </div>
</template>
