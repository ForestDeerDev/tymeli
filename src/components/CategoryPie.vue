<script setup>
import { computed } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([CanvasRenderer, PieChart, TooltipComponent, LegendComponent, TitleComponent])

const props = defineProps({
  stats: { type: Array, default: () => [] }
})

const totalMinutes = computed(() => props.stats.reduce((s, x) => s + x.minutes, 0))

const option = computed(() => ({
  title: {
    text: String(totalMinutes.value),
    subtext: 'Focus Minutes',
    left: '36%',
    top: '40%',
    textAlign: 'center',
    textStyle: { fontSize: 22, fontWeight: 700, color: '#1e293b' },
    subtextStyle: { fontSize: 10, color: '#94a3b8' },
    itemGap: 4
  },
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: '#e2e8f0',
    textStyle: { color: '#1e293b', fontSize: 12 },
    formatter: (p) => `${p.marker} ${p.name}<br/>${p.value} min (${p.percent}%)`
  },
  legend: {
    orient: 'vertical',
    right: '2%',
    top: 'center',
    icon: 'roundRect',
    itemWidth: 10,
    itemHeight: 10,
    itemGap: 10,
    formatter: (name) => {
      const s = props.stats.find((x) => x.name === name)
      if (!s) return name
      const pct = totalMinutes.value ? Math.round((s.minutes / totalMinutes.value) * 100) : 0
      return `${name}  ${pct}%`
    },
    textStyle: { color: '#475569', fontSize: 12 }
  },
  series: [
    {
      type: 'pie',
      radius: ['58%', '82%'],
      center: ['36%', '50%'],
      itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 6 },
      label: { show: false },
      labelLine: { show: false },
      emphasis: {
        scaleSize: 6,
        itemStyle: { shadowBlur: 12, shadowColor: 'rgba(15, 23, 42, 0.2)' }
      },
      animationType: 'scale',
      animationEasing: 'elasticOut',
      data: props.stats.map((s) => ({
        name: s.name,
        value: s.minutes,
        itemStyle: { color: s.color }
      }))
    }
  ]
}))
</script>

<template>
  <div class="pie-wrap">
    <VChart v-if="totalMinutes" class="pie-chart" :option="option" autoresize />
    <p v-else class="pie-empty">Complete a Pomodoro to see focus share by category</p>
  </div>
</template>

<style scoped>
.pie-wrap {
  width: 100%;
}
.pie-chart {
  width: 100%;
  height: 220px;
}
.pie-empty {
  margin: 0;
  font-size: 13px;
  color: #94a3b8;
  padding: 20px 0;
  text-align: center;
}
</style>
