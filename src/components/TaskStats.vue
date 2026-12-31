<script setup>
import { computed } from 'vue'
import { CATEGORY_COLORS, CATEGORY_NAMES, CATEGORY_ICONS } from '../constants/categories'

const props = defineProps({
  tasks: {
    type: Array,
    required: true
  }
})

const stats = computed(() => {
  const total = props.tasks.length
  const finished = props.tasks.filter((t) => t.finished).length
  const unfinished = total - finished
  const dist = CATEGORY_NAMES.map((cat) => {
    const count = props.tasks.filter((t) => t.category === cat).length
    return {
      name: cat,
      count,
      color: CATEGORY_COLORS[cat],
      percent: total ? Math.round((count / total) * 100) : 0
    }
  }).filter((item) => item.count > 0)
  return {
    total,
    finished,
    unfinished,
    dist,
    rate: total ? Math.round((finished / total) * 100) : 0
  }
})
</script>

<template>
  <div class="card stats-panel">
    <div class="panel-head">
      <h3>Live Statistics</h3>
    </div>

    <div class="kpi-row">
      <div class="kpi-box">
        <span class="kpi-val">{{ stats.total }}</span>
        <span class="kpi-lbl">Total Tasks</span>
      </div>
      <div class="kpi-box green">
        <span class="kpi-val">{{ stats.finished }}</span>
        <span class="kpi-lbl">Completed</span>
      </div>
      <div class="kpi-box orange">
        <span class="kpi-val">{{ stats.unfinished }}</span>
        <span class="kpi-lbl">Active</span>
      </div>
    </div>

    <div class="completion-strip">
      <div class="completion-head">
        <span>Overall Completion</span>
        <strong>{{ stats.rate }}%</strong>
      </div>
      <div class="completion-track">
        <span class="completion-fill" :style="{ width: stats.rate + '%' }"></span>
      </div>
    </div>

    <div class="dist-list">
      <div v-for="item in stats.dist" :key="item.name" class="dist-row">
        <div class="dist-meta">
          <component
            :is="CATEGORY_ICONS[item.name]"
            :size="14"
            :style="{ color: item.color }"
            class="dist-ico"
          />
          <span class="dist-name">{{ item.name }}</span>
          <span class="dist-percent">{{ item.percent }}%</span>
          <span class="dist-count">{{ item.count }}</span>
        </div>
        <div class="dist-bar">
          <span
            class="dist-fill"
            :style="{ width: item.percent + '%', background: item.color }"
          ></span>
        </div>
      </div>
    </div>
  </div>
</template>
