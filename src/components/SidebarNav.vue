<script setup>
import { ref } from 'vue'
import {
  LayoutDashboard,
  ListChecks,
  CalendarDays,
  Timer,
  Info,
  Plus,
  Pencil,
  Trash2
} from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { CATEGORY_ICONS } from '../constants/categories'
import { useWorkspaces } from '../composables/useWorkspaces'
import { useWorkspaceNotes } from '../composables/useWorkspaceNotes'
import { useWorkspaceResources } from '../composables/useWorkspaceResources'
import WorkspaceDialog from './WorkspaceDialog.vue'

defineProps({
  categories: {
    type: Array,
    default: () => []
  }
})

const route = useRoute()
const router = useRouter()

const goCategory = (cat) => {
  router.push({ path: '/tasks', query: { cat: cat.name } })
}

const { workspaces, countTasks, addWorkspace, updateWorkspace, removeWorkspace, deriveAbbr } =
  useWorkspaces()
const { countNotes } = useWorkspaceNotes()
const { countResources } = useWorkspaceResources()

const dialogOpen = ref(false)
const editingWs = ref(null)

const openCreate = () => {
  editingWs.value = null
  dialogOpen.value = true
}

const openEdit = (ws) => {
  editingWs.value = ws
  dialogOpen.value = true
}

const onDialogSubmit = (payload) => {
  if (editingWs.value) updateWorkspace(editingWs.value.id, payload)
  else addWorkspace(payload)
}

const goWorkspace = (ws) => {
  router.push(`/workspace/${ws.id}`)
}

const removeWs = (ws) => {
  const parts = []
  if (countTasks(ws.id) > 0) parts.push('tasks will be unlinked (kept intact)')
  const nNote = countNotes(ws.id)
  if (nNote > 0) parts.push(`${nNote} notes will be deleted`)
  const nRes = countResources(ws.id)
  if (nRes > 0) parts.push(`${nRes} resources will be deleted`)
  const message = parts.length
    ? `Delete workspace "${ws.name}"? ${parts.join(', ')}.`
    : `Delete workspace "${ws.name}"?`
  if (!window.confirm(message)) return
  removeWorkspace(ws.id)
}
</script>

<template>
  <aside class="sidebar">
    <nav class="nav-card">
      <router-link to="/home" class="nav-item" active-class="active">
        <span class="nav-icon"><LayoutDashboard :size="17" /></span>
        <span>Dashboard</span>
      </router-link>
      <router-link to="/tasks" class="nav-item" active-class="active">
        <span class="nav-icon"><ListChecks :size="17" /></span>
        <span>Task List</span>
      </router-link>
      <router-link to="/calendar" class="nav-item" active-class="active">
        <span class="nav-icon"><CalendarDays :size="17" /></span>
        <span>Calendar</span>
      </router-link>
      <router-link to="/pomodoro" class="nav-item" active-class="active">
        <span class="nav-icon"><Timer :size="17" /></span>
        <span>Pomodoro</span>
      </router-link>
      <router-link to="/about" class="nav-item" active-class="active">
        <span class="nav-icon"><Info :size="17" /></span>
        <span>About</span>
      </router-link>
    </nav>

    <div class="sidebar-group cat-group">
      <div class="group-title">
        <span>Categories</span>
        <span class="group-add"><Plus :size="14" /></span>
      </div>
      <div class="nav-card">
        <div
          v-for="cat in categories"
          :key="cat.name"
          class="cat-item"
          :class="{ active: route.query.cat === cat.name }"
          @click="goCategory(cat)"
        >
          <span class="cat-name">
            <component :is="CATEGORY_ICONS[cat.name]" :size="17" :style="{ color: cat.color }" />
            {{ cat.name }}
          </span>
          <span class="dot" :style="{ backgroundColor: cat.color }"></span>
        </div>
      </div>
    </div>

    <div class="sidebar-group">
      <div class="group-title">
        <span>Workspaces</span>
        <button type="button" class="group-add" title="New workspace" @click="openCreate">
          <Plus :size="14" />
        </button>
      </div>
      <div class="nav-card">
        <div
          v-for="ws in workspaces"
          :key="ws.id"
          class="ws-item"
          :class="{ active: route.path === '/workspace/' + ws.id }"
          @click="goWorkspace(ws)"
        >
          <span class="ws-badge" :style="{ backgroundColor: ws.color }">{{
            deriveAbbr(ws.name)
          }}</span>
          <span class="ws-text">
            <span class="ws-name">{{ ws.name }}</span>
            <span class="ws-sub"
              >{{ ws.subtitle || 'No description' }} · {{ countTasks(ws.id) }} tasks</span
            >
          </span>
          <span class="ws-actions" @click.stop>
            <button type="button" title="Edit workspace" @click="openEdit(ws)">
              <Pencil :size="12" />
            </button>
            <button type="button" title="Delete workspace" @click="removeWs(ws)">
              <Trash2 :size="12" />
            </button>
          </span>
        </div>
        <div v-if="workspaces.length === 0" class="ws-item ws-empty-item">
          No workspaces yet. Click + above to create one.
        </div>
      </div>
      <WorkspaceDialog v-model:open="dialogOpen" :workspace="editingWs" @submit="onDialogSubmit" />
    </div>
  </aside>
</template>
