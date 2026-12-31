<script setup>
import { computed } from 'vue'
import { use, graphic } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart } from 'echarts/charts'
import { TooltipComponent, GridComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([CanvasRenderer, BarChart, TooltipComponent, GridComponent])

const props = defineProps({
  stats: { type: Array, default: () => [] }
})

const total = computed(() => props.stats.reduce((s, d) => s + d.count, 0))
const maxCount = computed(() => Math.max(...props.stats.map((d) => d.count), 1))

const normalColor = new graphic.LinearGradient(0, 0, 0, 1, [
  { offset: 0, color: '#34d399' },
  { offset: 1, color: '#10b981' }
])
const peakColor = new graphic.LinearGradient(0, 0, 0, 1, [
  { offset: 0, color: '#10b981' },
  { offset: 1, color: '#047857' }
])

const option = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(16, 185, 129, 0.06)' } },
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: '#e2e8f0',
    textStyle: { color: '#1e293b', fontSize: 12 },
    formatter: (params) => {
      const p = params[0]
      const d = props.stats[p.dataIndex]
      return `${d.date}<br/>${p.marker} ${p.value} pomodoros`
    }
  },
  grid: { left: 6, right: 6, top: 28, bottom: 4, containLabel: true },
  xAxis: {
    type: 'category',
    data: props.stats.map((d) => d.label),
    axisLabel: { color: '#94a3b8', fontSize: 12 },
    axisLine: { lineStyle: { color: '#e2e8f0' } },
    axisTick: { show: false }
  },
  yAxis: {
    type: 'value',
    minInterval: 1,
    splitLine: { lineStyle: { color: '#eef2f7', type: 'dashed' } },
    axisLabel: { color: '#94a3b8', fontSize: 10 }
  },
  series: [
    {
      type: 'bar',
      barMaxWidth: 26,
      label: {
        show: true,
        position: 'top',
        color: '#10b981',
        fontWeight: 600,
        fontSize: 12,
        formatter: (p) => (p.value > 0 ? p.value : '')
      },
      itemStyle: {
        borderRadius: [6, 6, 2, 2],
        color: (p) => (p.value > 0 && p.value === maxCount.value ? peakColor : normalColor)
      },
      animationDelay: (i) => i * 60,
      data: props.stats.map((d) => d.count)
    }
  ],
  animationEasing: 'elasticOut'
}))
</script>

<template>
  <div class="week-wrap">
    <div class="week-tip">
      This week: <strong>{{ total }}</strong> pomodoros,
      <strong>{{ (total / 7).toFixed(1) }}</strong> per day
    </div>
    <VChart class="week-chart" :option="option" autoresize />
    <div class="week-caption">
      Bar height is the number of pomodoros completed that day; the darkest bar marks the weekly
      peak
    </div>
  </div>
</template>

<style scoped>
.week-tip {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 4px;
}
.week-tip strong {
  color: #10b981;
}
.week-chart {
  width: 100%;
  height: 220px;
}
.week-caption {
  font-size: 12px;
  color: #94a3b8;
}
</style>
