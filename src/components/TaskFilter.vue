<script setup>
import { CATEGORY_NAMES } from '../constants/categories'
import { useWorkspaces } from '../composables/useWorkspaces'
import { Search } from 'lucide-vue-next'

const { workspaces } = useWorkspaces()

defineProps({
  keyword: { type: String, default: '' },
  category: { type: String, default: '' },
  priority: { type: String, default: '' },
  sortBy: { type: String, default: '' },
  showUnfinished: Boolean,
  showFinished: Boolean,
  hasFinished: Boolean,
  workspace: { type: String, default: '' }
})

const emit = defineEmits([
  'update:keyword',
  'update:category',
  'update:priority',
  'update:sortBy',
  'update:showUnfinished',
  'update:showFinished',
  'update:workspace',
  'clear-finished'
])
</script>

<template>
  <div class="filter-bar">
    <div class="search-pill">
      <span class="search-icon"><Search :size="16" /></span>
      <input
        :value="keyword"
        type="text"
        placeholder="Search tasks..."
        @input="emit('update:keyword', $event.target.value)"
      />
    </div>

    <div class="filter-actions">
      <select
        :value="category"
        class="filter-select"
        @change="emit('update:category', $event.target.value)"
      >
        <option value="All">All Categories</option>
        <option v-for="name in CATEGORY_NAMES" :key="name" :value="name">{{ name }}</option>
      </select>

      <select
        :value="workspace"
        class="filter-select"
        @change="emit('update:workspace', $event.target.value)"
      >
        <option value="">All Workspaces</option>
        <option v-for="ws in workspaces" :key="ws.id" :value="ws.id">{{ ws.name }}</option>
        <option value="__none__">No Workspace</option>
      </select>

      <select
        :value="priority"
        class="filter-select"
        @change="emit('update:priority', $event.target.value)"
      >
        <option value="All">All Priorities</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>

      <label class="check-pill">
        <input
          type="checkbox"
          :checked="showUnfinished"
          @change="emit('update:showUnfinished', $event.target.checked)"
        />
        <span>Active</span>
      </label>

      <label class="check-pill">
        <input
          type="checkbox"
          :checked="showFinished"
          @change="emit('update:showFinished', $event.target.checked)"
        />
        <span>Completed</span>
      </label>

      <select
        :value="sortBy"
        class="filter-select"
        title="Sort by"
        @change="emit('update:sortBy', $event.target.value)"
      >
        <option value="deadline">Sort by Deadline</option>
        <option value="priority">Sort by Priority</option>
        <option value="created">Sort by Created</option>
      </select>

      <button class="btn-clear" :disabled="!hasFinished" @click="emit('clear-finished')">
        Clear Completed Tasks
      </button>
    </div>
  </div>
</template>
