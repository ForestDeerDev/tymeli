<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  tasks: {
    type: Array,
    default: () => []
  },
  selectedDate: {
    type: String,
    default: ''
  },
  large: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:selectedDate'])

const now = new Date()
const viewYear = ref(now.getFullYear())
const viewMonth = ref(now.getMonth())

const pad2 = (n) => String(n).padStart(2, '0')
const formatYMD = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`

const todayStr = formatYMD(now.getFullYear(), now.getMonth(), now.getDate())

const monthTitle = computed(() => {
  return new Date(viewYear.value, viewMonth.value, 1).toLocaleString('en-US', {
    month: 'long'
  })
})

const taskDateSet = computed(() => {
  const set = new Set()
  for (const t of props.tasks) {
    if (t.deadline && /^\d{4}-\d{2}-\d{2}$/.test(t.deadline)) {
      set.add(t.deadline)
    }
  }
  return set
})

const calendarCells = computed(() => {
  const firstWeekday = new Date(viewYear.value, viewMonth.value, 1).getDay()
  const leadingEmpty = firstWeekday === 0 ? 6 : firstWeekday - 1
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()

  const list = []
  for (let i = 0; i < leadingEmpty; i++) {
    list.push({ day: null, dateStr: '', key: `lead-${i}` })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatYMD(viewYear.value, viewMonth.value, d)
    list.push({
      day: d,
      dateStr,
      key: dateStr,
      isToday: dateStr === todayStr,
      hasTask: taskDateSet.value.has(dateStr)
    })
  }
  return list
})

const prevMonth = () => {
  if (viewMonth.value === 0) {
    viewMonth.value = 11
    viewYear.value -= 1
  } else {
    viewMonth.value -= 1
  }
}

const nextMonth = () => {
  if (viewMonth.value === 11) {
    viewMonth.value = 0
    viewYear.value += 1
  } else {
    viewMonth.value += 1
  }
}

const handleSelectDay = (dateStr) => {
  if (!dateStr) return
  if (props.selectedDate === dateStr) {
    emit('update:selectedDate', '')
  } else {
    emit('update:selectedDate', dateStr)
  }
}
</script>

<template>
  <div class="card calendar-widget" :class="{ 'calendar-large': large }">
    <div class="cal-top">
      <button type="button" class="cal-nav-btn" title="Previous month" @click="prevMonth">‹</button>
      <div class="cal-heading">
        <strong>{{ monthTitle }}</strong>
        <span>{{ viewYear }}</span>
      </div>
      <button type="button" class="cal-nav-btn" title="Next month" @click="nextMonth">›</button>
    </div>

    <div class="cal-weekdays">
      <span v-for="w in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="w">
        {{ w }}
      </span>
    </div>

    <div class="cal-days">
      <button
        v-for="cell in calendarCells"
        :key="cell.key"
        type="button"
        class="cal-day-cell"
        :disabled="!cell.day"
        :class="{
          empty: !cell.day,
          today: cell.isToday,
          selected: cell.dateStr && cell.dateStr === selectedDate
        }"
        @click="handleSelectDay(cell.dateStr)"
      >
        <span v-if="cell.day">{{ cell.day }}</span>
        <span v-if="cell.hasTask" class="cal-event-dot"></span>
      </button>
    </div>

    <div v-if="selectedDate" class="cal-footer">
      <span class="cal-filter-tip">
        <strong>{{ selectedDate }}</strong>
      </span>
      <button type="button" class="cal-clear-btn" @click="emit('update:selectedDate', '')">
        Back to Today
      </button>
    </div>
  </div>
</template>
