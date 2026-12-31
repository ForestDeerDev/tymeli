<script setup>
import { ref, computed } from 'vue'
import { use, graphic } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { TooltipComponent, GridComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([CanvasRenderer, LineChart, TooltipComponent, GridComponent])

const props = defineProps({
  month: { type: Array, default: () => [] },
  year: { type: Array, default: () => [] }
})

const range = ref('month')

const data = computed(() => (range.value === 'month' ? props.month : props.year))
const total = computed(() => data.value.reduce((s, d) => s + d.minutes, 0))
const hasData = computed(() => data.value.some((d) => d.minutes > 0))

const areaColor = new graphic.LinearGradient(0, 0, 0, 1, [
  { offset: 0, color: 'rgba(16, 185, 129, 0.25)' },
  { offset: 1, color: 'rgba(16, 185, 129, 0.02)' }
])

const option = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'line',
      lineStyle: { color: '#10b981', type: 'dashed' }
    },
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: '#e2e8f0',
    textStyle: { color: '#1e293b', fontSize: 12 },
    formatter: (params) => {
      const p = params[0]
      return `${p.axisValue}<br/>${p.marker} Focus ${p.value} min`
    }
  },
  grid: { left: 8, right: 16, top: 24, bottom: 6, containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: data.value.map((d) => d.label),
    axisLabel: {
      color: '#94a3b8',
      fontSize: 10,
      interval: range.value === 'month' ? 4 : 0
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
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      showSymbol: range.value === 'year',
      lineStyle: { color: '#10b981', width: 2 },
      itemStyle: { color: '#10b981', borderColor: '#fff', borderWidth: 1.5 },
      emphasis: { scale: 1.6 },
      areaStyle: { color: areaColor },
      data: data.value.map((d) => d.minutes)
    }
  ]
}))

const switchRange = (key) => {
  range.value = key
}
</script>

<template>
  <div class="curve-wrap">
    <div class="curve-head">
      <div class="curve-tabs">
        <button class="curve-tab" :class="{ on: range === 'month' }" @click="switchRange('month')">
          Monthly (last 30 days)
        </button>
        <button class="curve-tab" :class="{ on: range === 'year' }" @click="switchRange('year')">
          Yearly (last 12 months)
        </button>
      </div>
      <span class="curve-total"
        >Total <strong>{{ total }}</strong> min</span
      >
    </div>

    <VChart v-if="hasData" class="curve-chart" :option="option" autoresize />
    <p v-else class="curve-empty">No focus data in this period</p>
  </div>
</template>

<style scoped>
.curve-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}
.curve-tabs {
  display: flex;
  gap: 6px;
  background: #f1f5f9;
  border-radius: 999px;
  padding: 3px;
}
.curve-tab {
  border: 0;
  background: transparent;
  padding: 6px 14px;
  font-size: 13px;
  border-radius: 999px;
  cursor: pointer;
  color: #475569;
}
.curve-tab.on {
  background: #fff;
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}
.curve-total {
  font-size: 13px;
  color: #64748b;
}
.curve-total strong {
  color: #10b981;
  font-variant-numeric: tabular-nums;
}
.curve-chart {
  width: 100%;
  height: 240px;
}
.curve-empty {
  margin: 0;
  font-size: 13px;
  color: #94a3b8;
  text-align: center;
  padding: 24px 0;
}
</style>
