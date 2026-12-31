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

const top = computed(() => props.stats.slice(0, 5))
const medals = ['🥇', '🥈', '🥉', '④', '⑤']

const normalColor = new graphic.LinearGradient(1, 0, 0, 0, [
  { offset: 0, color: '#34d399' },
  { offset: 1, color: '#10b981' }
])
const topColor = new graphic.LinearGradient(1, 0, 0, 0, [
  { offset: 0, color: '#10b981' },
  { offset: 1, color: '#047857' }
])

const option = computed(() => ({
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: '#e2e8f0',
    textStyle: { color: '#1e293b', fontSize: 12 },
    formatter: (p) => {
      const s = top.value[p.dataIndex]
      return `${p.name}<br/>${p.marker} ${s.count} pomodoros / ${s.minutes} min`
    }
  },
  grid: { left: 6, right: 44, top: 10, bottom: 4, containLabel: true },
  xAxis: {
    type: 'value',
    minInterval: 1,
    splitLine: { lineStyle: { color: '#eef2f7', type: 'dashed' } },
    axisLabel: { color: '#94a3b8', fontSize: 10 }
  },
  yAxis: {
    type: 'category',
    inverse: true,
    data: top.value.map((s) => s.taskName),
    axisLabel: {
      color: '#1e293b',
      fontSize: 13,
      formatter: (name, index) => {
        const short = name.length > 8 ? `${name.slice(0, 8)}…` : name
        return `${medals[index] ?? ''} ${short}`
      }
    },
    axisLine: { show: false },
    axisTick: { show: false }
  },
  series: [
    {
      type: 'bar',
      barMaxWidth: 16,
      itemStyle: {
        borderRadius: [0, 8, 8, 0],
        color: (p) => (p.dataIndex === 0 ? topColor : normalColor)
      },
      label: {
        show: true,
        position: 'right',
        color: '#64748b',
        fontSize: 11,
        formatter: (p) => `${top.value[p.dataIndex].minutes} min`
      },
      animationDelay: (i) => i * 80,
      data: top.value.map((s) => s.count)
    }
  ],
  animationEasing: 'elasticOut'
}))
</script>

<template>
  <div class="rank-wrap">
    <VChart class="rank-chart" :option="option" autoresize />
    <div class="rank-caption">
      Bar length is the pomodoro count; the right label is total focus minutes
    </div>
  </div>
</template>

<style scoped>
.rank-chart {
  width: 100%;
  height: 220px;
}
.rank-caption {
  font-size: 12px;
  color: #94a3b8;
}
</style>
