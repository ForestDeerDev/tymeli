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

const pad2 = (n) => String(n).padStart(2, '0')

const peak = computed(() =>
  props.stats.reduce((best, h) => (!best || h.minutes > best.minutes ? h : best), null)
)
const peakMinutes = computed(() => (peak.value ? peak.value.minutes : 0))
const peakHourText = computed(() =>
  peak.value && peak.value.minutes ? `${pad2(peak.value.hour)}:00` : ''
)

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
      const hour = parseInt(p.name, 10)
      return `${pad2(hour)}:00 - ${pad2((hour + 1) % 24)}:00<br/>${p.marker} Focus ${p.value} min`
    }
  },
  grid: { left: 6, right: 6, top: 20, bottom: 4, containLabel: true },
  xAxis: {
    type: 'category',
    data: props.stats.map((h) => pad2(h.hour)),
    axisLabel: {
      interval: (i) => i % 3 === 0,
      color: '#94a3b8',
      fontSize: 10
    },
    axisLine: { lineStyle: { color: '#e2e8f0' } },
    axisTick: { show: false }
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { color: '#eef2f7', type: 'dashed' } },
    axisLabel: { color: '#94a3b8', fontSize: 10 }
  },
  series: [
    {
      type: 'bar',
      barMaxWidth: 14,
      itemStyle: {
        borderRadius: [4, 4, 2, 2],
        color: (p) => (p.value > 0 && p.value === peakMinutes.value ? peakColor : normalColor)
      },
      animationDelay: (i) => i * 15,
      data: props.stats.map((h) => h.minutes)
    }
  ],
  animationEasing: 'elasticOut'
}))
</script>

<template>
  <div class="hour-wrap">
    <div v-if="peakHourText" class="hour-tip">
      Peak focus hour: <strong>{{ peakHourText }}</strong>, {{ peakMinutes }} min total
    </div>
    <VChart class="hour-chart" :option="option" autoresize />
    <div class="hour-caption">
      X axis shows the 24 hours of a day (0–23); bar height is the total focus minutes in that hour
    </div>
  </div>
</template>

<style scoped>
.hour-tip {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 4px;
}
.hour-tip strong {
  color: #10b981;
}
.hour-chart {
  width: 100%;
  height: 220px;
}
.hour-caption {
  font-size: 12px;
  color: #94a3b8;
}
</style>
