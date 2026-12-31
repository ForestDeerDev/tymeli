<script setup>
import TaskCard from './TaskCard.vue'

defineProps({
  tasks: {
    type: Array,
    required: true
  },
  title: {
    type: String,
    default: "Today's Tasks"
  },
  hideDate: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggle-finish', 'delete-task', 'update-task'])
</script>

<template>
  <div class="list-section">
    <div class="list-header">
      <h3>{{ title }}</h3>
    </div>

    <TransitionGroup v-if="tasks.length > 0" name="content-swap" tag="div" class="task-stack">
      <TaskCard
        v-for="item in tasks"
        :key="item.id"
        :task="item"
        :hide-date="hideDate"
        @toggle-finish="emit('toggle-finish', $event)"
        @delete-task="emit('delete-task', $event)"
        @update-task="emit('update-task', $event)"
      />
    </TransitionGroup>

    <div v-else class="empty-card card">
      <slot name="empty">
        <p class="empty-title">No matching tasks</p>
        <p class="empty-sub">
          No tasks match the current filters. Try changing the search keyword or checkbox filters.
        </p>
      </slot>
    </div>
  </div>
</template>
