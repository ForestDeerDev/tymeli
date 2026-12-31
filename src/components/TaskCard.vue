<script setup>
import { ref, reactive, computed } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import { CATEGORY_NAMES, CATEGORY_ICONS } from '../constants/categories'
import { useWorkspaces } from '../composables/useWorkspaces'

const catIcon = (name) => CATEGORY_ICONS[name] || null

const props = defineProps({
  task: {
    type: Object,
    required: true
  },
  selectable: {
    type: Boolean,
    default: false
  },
  selected: {
    type: Boolean,
    default: false
  },
  hideDate: {
    type: Boolean,
    default: false
  }
})

const { workspaces, workspaceById } = useWorkspaces()

const wsOf = computed(() => (props.task.workspaceId ? workspaceById(props.task.workspaceId) : null))

const emit = defineEmits(['toggle-finish', 'delete-task', 'update-task', 'toggle-select'])

const isEditing = ref(false)
const editForm = reactive({
  name: '',
  category: '',
  priority: '',
  deadline: '',
  remark: '',
  workspaceId: ''
})

const priorityClass = computed(() => {
  const map = {
    High: 'priority-high',
    Medium: 'priority-medium',
    Low: 'priority-low'
  }
  return map[props.task.priority] || 'priority-low'
})

const cardStyle = computed(() => ({
  opacity: props.task.finished ? 0.6 : 1,
  transition: 'all 0.25s ease'
}))

const startEdit = () => {
  Object.assign(editForm, {
    name: props.task.name,
    category: props.task.category,
    priority: props.task.priority,
    deadline: props.task.deadline === 'No deadline' ? '' : props.task.deadline,
    remark: props.task.remark === 'No remarks' ? '' : props.task.remark,
    workspaceId: props.task.workspaceId || ''
  })
  isEditing.value = true
}

const saveEdit = () => {
  if (!editForm.name.trim()) return
  emit('update-task', {
    ...props.task,
    name: editForm.name.trim(),
    category: editForm.category,
    priority: editForm.priority,
    deadline: editForm.deadline || 'No deadline',
    remark: editForm.remark.trim() || 'No remarks',
    workspaceId: editForm.workspaceId || null
  })
  isEditing.value = false
}

const cancelEdit = () => {
  isEditing.value = false
}
</script>

<template>
  <div class="task-card" :class="[priorityClass, { done: task.finished }]" :style="cardStyle">
    <template v-if="!isEditing">
      <input
        v-if="selectable"
        type="checkbox"
        class="batch-check"
        :checked="selected"
        title="Select this task"
        @change="emit('toggle-select', task.id)"
      />
      <div class="task-left">
        <input
          type="checkbox"
          class="task-check"
          :checked="task.finished"
          @change="emit('toggle-finish', task.id)"
        />
        <div class="task-info">
          <div class="task-title-row">
            <span class="task-name">{{ task.name }}</span>
            <span class="priority-badge">{{ task.priority }}</span>
            <span class="category-badge">
              <component :is="catIcon(task.category)" v-if="catIcon(task.category)" :size="12" />
              {{ task.category }}
            </span>
            <span
              v-if="wsOf"
              class="ws-chip"
              :style="{ '--ws-c': wsOf.color }"
              :title="'Workspace: ' + wsOf.name"
            >
              {{ wsOf.name }}
            </span>
          </div>
          <p class="task-remark">{{ task.remark }}</p>
        </div>
      </div>

      <div class="task-right">
        <span v-if="!hideDate" class="task-deadline">{{ task.deadline }}</span>
        <span class="task-timerange">{{ task.timeRange }}</span>
        <button class="btn-edit" title="Edit" @click.stop="startEdit"><Pencil :size="14" /></button>
        <button class="btn-del" title="Delete" @click.stop="emit('delete-task', task.id)">
          <Trash2 :size="14" />
        </button>
      </div>
    </template>

    <template v-else>
      <div class="edit-box">
        <input v-model.trim="editForm.name" type="text" placeholder="Task name" />
        <div class="edit-controls">
          <select v-model="editForm.category">
            <option v-for="name in CATEGORY_NAMES" :key="name" :value="name">{{ name }}</option>
          </select>
          <select v-model="editForm.priority">
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select v-model="editForm.workspaceId" title="Workspace">
            <option value="">No workspace</option>
            <option v-for="ws in workspaces" :key="ws.id" :value="ws.id">{{ ws.name }}</option>
          </select>
          <input v-model="editForm.deadline" type="date" />
        </div>
        <textarea v-model.trim="editForm.remark" rows="2" placeholder="Notes"></textarea>
        <div class="edit-btns">
          <button class="btn-save" @click="saveEdit">Save</button>
          <button class="btn-cancel" @click="cancelEdit">Cancel</button>
        </div>
      </div>
    </template>
  </div>
</template>
