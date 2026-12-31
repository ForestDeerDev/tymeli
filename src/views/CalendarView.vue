<script setup>
import { ref } from 'vue'
import { LayoutGrid, CalendarDays } from 'lucide-vue-next'
import WeekTimeline from '../components/WeekTimeline.vue'
import MonthPlanning from '../components/MonthPlanning.vue'
import { useTasks } from '../composables/useTasks'

const { tasks } = useTasks()

const pad2 = (n) => String(n).padStart(2, '0')
const formatYMD = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

const view = ref('week')
const weekAnchor = ref(formatYMD(new Date()))

const gotoDay = (dateStr) => {
  weekAnchor.value = dateStr
  view.value = 'week'
}
</script>

<template>
  <div class="plan-page">
    <header class="plan-head">
      <div class="view-switch plan-switch">
        <button :class="{ on: view === 'week' }" @click="view = 'week'">
          <LayoutGrid :size="13" /> Week
        </button>
        <button :class="{ on: view === 'month' }" @click="view = 'month'">
          <CalendarDays :size="13" /> Month
        </button>
      </div>
    </header>

    <main class="plan-body">
      <Transition name="content-swap" mode="out-in">
        <WeekTimeline
          v-if="view === 'week'"
          key="week"
          :tasks="tasks"
          :anchor="weekAnchor"
          @update:anchor="weekAnchor = $event"
        />
        <MonthPlanning v-else key="month" :tasks="tasks" @goto-day="gotoDay" />
      </Transition>
    </main>
  </div>
</template>

<style scoped>
.plan-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-height: calc(100vh - 112px);
}
.plan-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}
.plan-switch {
  padding: 4px;
}
.plan-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
</style>
