<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  LayoutDashboard,
  ListChecks,
  FileText,
  Link2,
  Plus,
  Pencil,
  Trash2,
  ExternalLink
} from 'lucide-vue-next'
import TaskCard from '../components/TaskCard.vue'
import TaskForm from '../components/TaskForm.vue'
import WorkspaceDialog from '../components/WorkspaceDialog.vue'
import { useTasks } from '../composables/useTasks'
import { useWorkspaces } from '../composables/useWorkspaces'
import { useWorkspaceNotes } from '../composables/useWorkspaceNotes'
import { useWorkspaceResources } from '../composables/useWorkspaceResources'

const route = useRoute()
const router = useRouter()

const { tasks, addTask, toggleFinish, deleteTask, updateTask } = useTasks()
const { workspaceById, updateWorkspace, deriveAbbr } = useWorkspaces()
const { notesOf, addNote, updateNote, removeNote } = useWorkspaceNotes()
const { resourcesOf, addResource, updateResource, removeResource } = useWorkspaceResources()

const ws = computed(() => workspaceById(route.params.id))

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'tasks', label: 'Tasks', icon: ListChecks },
  { key: 'notes', label: 'Notes', icon: FileText },
  { key: 'resources', label: 'Resources', icon: Link2 }
]
const activeTab = ref('overview')

// Reset to overview when switching workspaces so tab state does not leak across projects
watch(
  () => route.params.id,
  () => {
    activeTab.value = 'overview'
  }
)

const headDialogOpen = ref(false)
const onHeadSubmit = (payload) => {
  if (ws.value) updateWorkspace(ws.value.id, payload)
}

const wsTasks = computed(() => {
  const list = tasks.value.filter((t) => t.workspaceId === ws.value?.id)
  return [...list].sort((a, b) => (a.finished ? 1 : 0) - (b.finished ? 1 : 0))
})
const doneCount = computed(() => wsTasks.value.filter((t) => t.finished).length)
const progress = computed(() =>
  wsTasks.value.length ? Math.round((doneCount.value / wsTasks.value.length) * 100) : 0
)

const showTaskForm = ref(false)

const wsNotes = computed(() => [...notesOf(ws.value?.id)].sort((a, b) => b.updatedAt - a.updatedAt))

const noteEditingId = ref(null) // null = list mode, 'new' = creating, otherwise the note id being edited
const noteForm = reactive({ title: '', content: '' })

const openNewNote = () => {
  noteForm.title = ''
  noteForm.content = ''
  noteEditingId.value = 'new'
}

const openEditNote = (n) => {
  noteForm.title = n.title
  noteForm.content = n.content
  noteEditingId.value = n.id
}

const saveNote = () => {
  if (!noteForm.title.trim() && !noteForm.content.trim()) return
  if (noteEditingId.value === 'new') {
    addNote(ws.value.id, { title: noteForm.title, content: noteForm.content })
  } else {
    updateNote(noteEditingId.value, {
      title: noteForm.title.trim() || 'Untitled note',
      content: noteForm.content.trim()
    })
  }
  noteEditingId.value = null
}

const removeNoteById = (n) => {
  if (window.confirm(`Delete note "${n.title}"?`)) removeNote(n.id)
}

const wsRes = computed(() =>
  [...resourcesOf(ws.value?.id)].sort((a, b) => b.createdAt - a.createdAt)
)

const resEditingId = ref(null)
const resForm = reactive({ title: '', url: '', desc: '' })

const openNewRes = () => {
  resForm.title = ''
  resForm.url = ''
  resForm.desc = ''
  resEditingId.value = 'new'
}

const openEditRes = (r) => {
  resForm.title = r.title
  resForm.url = r.url
  resForm.desc = r.desc
  resEditingId.value = r.id
}

const saveRes = () => {
  if (!resForm.title.trim()) return
  const payload = { title: resForm.title, url: resForm.url, desc: resForm.desc }
  if (resEditingId.value === 'new') addResource(ws.value.id, payload)
  else updateResource(resEditingId.value, payload)
  resEditingId.value = null
}

const removeResById = (r) => {
  if (window.confirm(`Delete resource "${r.title}"?`)) removeResource(r.id)
}

const fmtTime = (ts) => {
  const d = new Date(ts)
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}
</script>

<template>
  <div v-if="ws" class="wsp-page" :style="{ '--ws-c': ws.color }">
    <header class="wsp-head">
      <span class="wsp-badge">{{ deriveAbbr(ws.name) }}</span>
      <div class="wsp-head-text">
        <h1 class="wsp-title">{{ ws.name }}</h1>
        <p class="wsp-sub">
          {{ ws.subtitle || 'No description' }} · {{ wsTasks.length }} tasks ·
          {{ wsNotes.length }} notes · {{ wsRes.length }} resources
        </p>
      </div>
      <button
        type="button"
        class="wsp-btn ghost"
        title="Edit workspace info"
        @click="headDialogOpen = true"
      >
        <Pencil :size="13" /> Edit
      </button>
    </header>

    <nav class="wsp-tabs">
      <button
        v-for="t in TABS"
        :key="t.key"
        type="button"
        class="wsp-tab"
        :class="{ active: activeTab === t.key }"
        @click="activeTab = t.key"
      >
        <component :is="t.icon" :size="15" />
        {{ t.label }}
      </button>
    </nav>

    <Transition name="content-swap" mode="out-in">
      <div :key="activeTab" class="wsp-tabbody">
        <section v-if="activeTab === 'overview'" class="card wsp-panel">
          <div class="wsp-kpis">
            <div class="wsp-kpi">
              <span class="wsp-kpi-num">{{ wsTasks.length }}</span>
              <span class="wsp-kpi-label">Total Tasks</span>
            </div>
            <div class="wsp-kpi green">
              <span class="wsp-kpi-num">{{ doneCount }}</span>
              <span class="wsp-kpi-label">Completed</span>
            </div>
            <div class="wsp-kpi orange">
              <span class="wsp-kpi-num">{{ wsTasks.length - doneCount }}</span>
              <span class="wsp-kpi-label">In Progress</span>
            </div>
          </div>

          <div class="completion-strip">
            <div class="completion-head">
              <span>Project Progress</span>
              <strong>{{ progress }}%</strong>
            </div>
            <div class="completion-track">
              <span class="completion-fill" :style="{ width: progress + '%' }"></span>
            </div>
          </div>

          <div class="wsp-desc">
            <div class="wsp-desc-head"><FileText :size="14" /> Project Description</div>
            <p v-if="ws.description" class="wsp-desc-text">{{ ws.description }}</p>
            <p v-else class="wsp-desc-empty">
              No project description yet. Click Edit in the top right to add one.
            </p>
          </div>
        </section>

        <section v-else-if="activeTab === 'tasks'" class="wsp-tabcol">
          <div class="wsp-toolbar">
            <span class="wsp-toolbar-text"
              >{{ wsTasks.length }} tasks, {{ doneCount }} completed</span
            >
            <button type="button" class="wsp-btn primary" @click="showTaskForm = !showTaskForm">
              <Plus :size="14" /> {{ showTaskForm ? 'Hide Form' : 'New Task' }}
            </button>
          </div>
          <TaskForm v-if="showTaskForm" :default-workspace="ws.id" @add-task="addTask" />
          <div v-if="wsTasks.length" class="wsp-task-list">
            <TaskCard
              v-for="t in wsTasks"
              :key="t.id"
              :task="t"
              @toggle-finish="toggleFinish"
              @delete-task="deleteTask"
              @update-task="updateTask"
            />
          </div>
          <div v-else class="card wsp-empty">
            <ListChecks :size="22" />
            <p>No tasks in this workspace yet</p>
            <button type="button" class="wsp-btn primary" @click="showTaskForm = true">
              Create the first task
            </button>
          </div>
        </section>

        <section v-else-if="activeTab === 'notes'" class="wsp-tabcol">
          <div class="wsp-toolbar">
            <span class="wsp-toolbar-text">{{ wsNotes.length }} notes</span>
            <button
              v-if="noteEditingId === null"
              type="button"
              class="wsp-btn primary"
              @click="openNewNote"
            >
              <Plus :size="14" /> New Note
            </button>
          </div>

          <div v-if="noteEditingId !== null" class="card wsp-editor">
            <input
              v-model.trim="noteForm.title"
              type="text"
              class="wsp-editor-title"
              placeholder="Note title"
            />
            <textarea
              v-model="noteForm.content"
              class="wsp-editor-body"
              rows="6"
              placeholder="Write something... (plain text)"
            ></textarea>
            <div class="wsp-editor-foot">
              <button type="button" class="wsp-btn ghost" @click="noteEditingId = null">
                Cancel
              </button>
              <button type="button" class="wsp-btn primary" @click="saveNote">Save</button>
            </div>
          </div>

          <div v-else-if="wsNotes.length" class="wsp-note-grid">
            <article v-for="n in wsNotes" :key="n.id" class="card wsp-note">
              <h4 class="wsp-note-title">{{ n.title }}</h4>
              <p class="wsp-note-content" :class="{ blank: !n.content }">
                {{ n.content || '(Empty note)' }}
              </p>
              <footer class="wsp-note-foot">
                <span class="wsp-note-time">{{ fmtTime(n.updatedAt) }}</span>
                <span class="wsp-item-actions">
                  <button type="button" title="Edit" @click="openEditNote(n)">
                    <Pencil :size="13" />
                  </button>
                  <button type="button" title="Delete" @click="removeNoteById(n)">
                    <Trash2 :size="13" />
                  </button>
                </span>
              </footer>
            </article>
          </div>

          <div v-else class="card wsp-empty">
            <FileText :size="22" />
            <p>No notes yet. Record ideas related to this project here.</p>
          </div>
        </section>

        <section v-else class="wsp-tabcol">
          <div class="wsp-toolbar">
            <span class="wsp-toolbar-text">{{ wsRes.length }} resources</span>
            <button
              v-if="resEditingId === null"
              type="button"
              class="wsp-btn primary"
              @click="openNewRes"
            >
              <Plus :size="14" /> Add Resource
            </button>
          </div>

          <div v-if="resEditingId !== null" class="card wsp-editor">
            <input
              v-model.trim="resForm.title"
              type="text"
              class="wsp-editor-title"
              placeholder="Resource name, e.g. Vue 3 official docs"
            />
            <input
              v-model.trim="resForm.url"
              type="text"
              class="wsp-editor-title url"
              placeholder="URL (optional), e.g. https://cn.vuejs.org"
            />
            <textarea
              v-model.trim="resForm.desc"
              class="wsp-editor-body"
              rows="2"
              placeholder="Notes (optional)"
            ></textarea>
            <div class="wsp-editor-foot">
              <button type="button" class="wsp-btn ghost" @click="resEditingId = null">
                Cancel
              </button>
              <button type="button" class="wsp-btn primary" @click="saveRes">Save</button>
            </div>
          </div>

          <div v-else-if="wsRes.length" class="wsp-res-list">
            <article v-for="r in wsRes" :key="r.id" class="card wsp-res">
              <div class="wsp-res-main">
                <a v-if="r.url" :href="r.url" target="_blank" rel="noopener" class="wsp-res-title">
                  {{ r.title }} <ExternalLink :size="12" />
                </a>
                <span v-else class="wsp-res-title">{{ r.title }}</span>
                <p v-if="r.desc" class="wsp-res-desc">{{ r.desc }}</p>
              </div>
              <span class="wsp-item-actions">
                <button type="button" title="Edit" @click="openEditRes(r)">
                  <Pencil :size="13" />
                </button>
                <button type="button" title="Delete" @click="removeResById(r)">
                  <Trash2 :size="13" />
                </button>
              </span>
            </article>
          </div>

          <div v-else class="card wsp-empty">
            <Link2 :size="22" />
            <p>No resources yet. Collect links and references related to this project.</p>
          </div>
        </section>
      </div>
    </Transition>

    <WorkspaceDialog v-model:open="headDialogOpen" :workspace="ws" @submit="onHeadSubmit" />
  </div>

  <div v-else class="card wsp-missing">
    <p>Workspace not found or has been deleted.</p>
    <button type="button" class="wsp-btn primary" @click="router.push('/tasks')">
      Back to Task List
    </button>
  </div>
</template>

<style scoped>
.wsp-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.wsp-head {
  display: flex;
  align-items: center;
  gap: 14px;
}

.wsp-badge {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: var(--ws-c);
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  box-shadow: 0 6px 14px color-mix(in srgb, var(--ws-c) 35%, transparent);
}

.wsp-head-text {
  flex: 1;
  min-width: 0;
}

.wsp-title {
  margin: 0;
  font-size: 20px;
  color: #0f172a;
  line-height: 1.3;
}

.wsp-sub {
  margin: 3px 0 0;
  font-size: 12.5px;
  color: #94a3b8;
}

.wsp-tabs {
  display: flex;
  gap: 2px;
  border-bottom: 1px solid #e2e8f0;
}

.wsp-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  margin-bottom: -1px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  font-family: inherit;
  font-size: 13.5px;
  color: #64748b;
  cursor: pointer;
  transition:
    color 0.12s ease,
    border-color 0.12s ease;
}

.wsp-tab:hover {
  color: #334155;
}

.wsp-tab.active {
  color: var(--ws-c);
  border-bottom-color: var(--ws-c);
  font-weight: 600;
}

.wsp-tabbody {
  min-height: 200px;
}

.wsp-tabcol,
.wsp-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wsp-kpis {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.wsp-kpi {
  border-radius: 12px;
  padding: 12px 6px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: #eff6ff;
  border: 1px solid rgba(59, 130, 246, 0.14);
}

.wsp-kpi.green {
  background: #ecfdf5;
  border-color: rgba(16, 185, 129, 0.16);
}

.wsp-kpi.orange {
  background: #fff7ed;
  border-color: rgba(249, 115, 22, 0.16);
}

.wsp-kpi-num {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
}

.wsp-kpi.green .wsp-kpi-num {
  color: #047857;
}

.wsp-kpi.orange .wsp-kpi-num {
  color: #c2410c;
}

.wsp-kpi-label {
  font-size: 11.5px;
  color: #64748b;
}

.wsp-desc {
  border-top: 1px solid #f1f5f9;
  padding-top: 12px;
}

.wsp-desc-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 8px;
}

.wsp-desc-text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: #334155;
  white-space: pre-wrap;
}

.wsp-desc-empty {
  margin: 0;
  font-size: 13px;
  color: #cbd5e1;
}

.wsp-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.wsp-toolbar-text {
  font-size: 12.5px;
  color: #94a3b8;
}

.wsp-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  border-radius: 10px;
  font-size: 13px;
  font-family: inherit;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.12s ease,
    color 0.12s ease;
}

.wsp-btn.primary {
  border: none;
  background: #0f172a;
  color: #ffffff;
}

.wsp-btn.primary:hover {
  background: #1e293b;
}

.wsp-btn.ghost {
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
}

.wsp-btn.ghost:hover {
  background: #f8fafc;
}

.wsp-task-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wsp-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 32px 16px;
  color: #94a3b8;
  text-align: center;
}

.wsp-empty p {
  margin: 0;
  font-size: 13px;
}

.wsp-editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wsp-editor-title {
  height: 36px;
  padding: 0 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  font-family: inherit;
  color: #0f172a;
  outline: none;
  transition:
    border-color 0.12s ease,
    box-shadow 0.12s ease;
}

.wsp-editor-title.url {
  height: 32px;
  font-size: 13px;
}

.wsp-editor-title:focus,
.wsp-editor-body:focus {
  border-color: var(--ws-c);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ws-c) 15%, transparent);
}

.wsp-editor-body {
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13.5px;
  line-height: 1.6;
  font-family: inherit;
  color: #0f172a;
  outline: none;
  resize: vertical;
  transition:
    border-color 0.12s ease,
    box-shadow 0.12s ease;
}

.wsp-editor-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.wsp-note-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}

.wsp-note {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wsp-note-title {
  margin: 0;
  font-size: 14px;
  color: #0f172a;
}

.wsp-note-content {
  margin: 0;
  flex: 1;
  font-size: 12.5px;
  line-height: 1.6;
  color: #64748b;
  white-space: pre-wrap;
  display: -webkit-box;
  line-clamp: 4;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.wsp-note-content.blank {
  color: #cbd5e1;
}

.wsp-note-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #f1f5f9;
  padding-top: 8px;
}

.wsp-note-time {
  font-size: 11.5px;
  color: #cbd5e1;
}

.wsp-item-actions {
  display: inline-flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.12s ease;
}

.wsp-note:hover .wsp-item-actions,
.wsp-res:hover .wsp-item-actions {
  opacity: 1;
}

.wsp-item-actions button {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background 0.12s ease,
    color 0.12s ease;
}

.wsp-item-actions button:hover {
  background: #f1f5f9;
  color: #475569;
}

.wsp-res-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wsp-res {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.wsp-res-main {
  min-width: 0;
}

.wsp-res-title {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  text-decoration: none;
}

a.wsp-res-title:hover {
  color: var(--ws-c);
}

.wsp-res-desc {
  margin: 4px 0 0;
  font-size: 12.5px;
  color: #94a3b8;
}

.wsp-missing {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 48px 16px;
}

.wsp-missing p {
  margin: 0;
  color: #64748b;
  font-size: 13.5px;
}
</style>
