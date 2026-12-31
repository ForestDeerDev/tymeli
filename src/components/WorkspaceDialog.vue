<script setup>
import { reactive, ref, watch, computed } from 'vue'
import { X } from 'lucide-vue-next'
import { WORKSPACE_COLORS } from '../composables/useWorkspaces'

const props = defineProps({
  open: Boolean,
  workspace: { type: Object, default: null }
})

const emit = defineEmits(['update:open', 'submit'])

const form = reactive({ name: '', subtitle: '', color: WORKSPACE_COLORS[0], description: '' })
const errorTip = ref('')

watch(
  () => props.open,
  (val) => {
    if (!val) return
    errorTip.value = ''
    if (props.workspace) {
      form.name = props.workspace.name
      form.subtitle = props.workspace.subtitle
      form.color = props.workspace.color
      form.description = props.workspace.description || ''
    } else {
      form.name = ''
      form.subtitle = ''
      form.description = ''
      form.color = WORKSPACE_COLORS[Math.floor(Math.random() * WORKSPACE_COLORS.length)]
    }
  }
)

const isEdit = computed(() => !!props.workspace)

const onSubmit = () => {
  if (!form.name.trim()) {
    errorTip.value = 'Please enter a workspace name'
    return
  }
  emit('submit', {
    name: form.name.trim(),
    subtitle: form.subtitle.trim(),
    color: form.color,
    description: form.description.trim()
  })
  emit('update:open', false)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="content-swap">
      <div v-if="open" class="ws-dialog-mask" @click.self="emit('update:open', false)">
        <div class="ws-dialog card">
          <header class="ws-dialog-head">
            <h3>{{ isEdit ? 'Edit Workspace' : 'New Workspace' }}</h3>
            <button
              type="button"
              class="ws-dialog-close"
              title="Close"
              @click="emit('update:open', false)"
            >
              <X :size="16" />
            </button>
          </header>

          <div class="ws-field">
            <label>Name</label>
            <input
              v-model.trim="form.name"
              type="text"
              placeholder="e.g. Lea Player"
              @input="errorTip = ''"
              @keydown.enter="onSubmit"
            />
          </div>

          <div class="ws-field">
            <label>Description</label>
            <input
              v-model.trim="form.subtitle"
              type="text"
              placeholder="Tech stack / one-line summary (optional, shown in sidebar)"
              @keydown.enter="onSubmit"
            />
          </div>

          <div class="ws-field">
            <label>Project Description</label>
            <textarea
              v-model="form.description"
              rows="3"
              placeholder="What is this project about? (optional, shown on the workspace overview)"
            ></textarea>
          </div>

          <div class="ws-field">
            <label>Accent Color</label>
            <div class="ws-color-row">
              <button
                v-for="c in WORKSPACE_COLORS"
                :key="c"
                type="button"
                class="ws-color-dot"
                :class="{ active: c === form.color }"
                :style="{ backgroundColor: c, '--dot-c': c }"
                :title="c"
                @click="form.color = c"
              ></button>
            </div>
          </div>

          <p v-if="errorTip" class="ws-dialog-error">{{ errorTip }}</p>

          <footer class="ws-dialog-foot">
            <button type="button" class="ws-btn ghost" @click="emit('update:open', false)">
              Cancel
            </button>
            <button type="button" class="ws-btn primary" @click="onSubmit">
              {{ isEdit ? 'Save' : 'Create' }}
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ws-dialog-mask {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.ws-dialog {
  width: min(380px, calc(100vw - 40px));
  padding: 20px;
}

.ws-dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.ws-dialog-head h3 {
  margin: 0;
  font-size: 16px;
  color: #0f172a;
}

.ws-dialog-close {
  border: none;
  background: transparent;
  color: #94a3b8;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background 0.12s ease,
    color 0.12s ease;
}

.ws-dialog-close:hover {
  background: #f1f5f9;
  color: #475569;
}

.ws-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.ws-field label {
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
}

.ws-field input {
  height: 36px;
  padding: 0 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13.5px;
  font-family: inherit;
  color: #0f172a;
  outline: none;
  transition:
    border-color 0.12s ease,
    box-shadow 0.12s ease;
}

.ws-field input:focus,
.ws-field textarea:focus {
  border-color: #94a3b8;
  box-shadow: 0 0 0 3px rgba(148, 163, 184, 0.18);
}

.ws-field textarea {
  padding: 8px 12px;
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

.ws-color-row {
  display: flex;
  gap: 8px;
}

.ws-color-dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  transition:
    transform 0.12s ease,
    box-shadow 0.12s ease;
}

.ws-color-dot.active {
  box-shadow:
    0 0 0 2px #ffffff,
    0 0 0 4px var(--dot-c);
  transform: scale(1.1);
}

.ws-dialog-error {
  margin: 0 0 10px;
  font-size: 12.5px;
  color: #dc2626;
}

.ws-dialog-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 4px;
}

.ws-btn {
  height: 34px;
  padding: 0 16px;
  border-radius: 10px;
  font-size: 13px;
  font-family: inherit;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.12s ease,
    color 0.12s ease;
}

.ws-btn.ghost {
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
}

.ws-btn.ghost:hover {
  background: #f8fafc;
}

.ws-btn.primary {
  border: none;
  background: #0f172a;
  color: #ffffff;
}

.ws-btn.primary:hover {
  background: #1e293b;
}
</style>
