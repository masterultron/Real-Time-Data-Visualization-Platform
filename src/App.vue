<template>
  <div class="min-h-screen bg-surface-900 text-slate-200 font-display flex flex-col">
    <ConnectionBanner :connected="store.isConnected" />
    <DashboardHeader
      :is-connected="store.isConnected"
      :last-updated="store.lastUpdated"
      :critical-count="store.criticalCount"
      :warning-count="store.warningCount"
    />

    <main class="flex-1 p-4 md:p-6 space-y-4 overflow-auto">
      <!-- Control Panel -->
      <ControlPanel
        :is-streaming="store.isStreaming"
        :current-range="store.timeRange"
        :current-chart-type="store.chartType"
        :stream-interval="store.streamInterval"
        @toggle-stream="dataStream.toggleStream()"
        @set-time-range="store.setTimeRange"
        @set-chart-type="store.setChartType"
        @set-interval="handleIntervalChange"
        @clear-history="store.clearHistory()"
      />

      <!-- Metric Cards Grid -->
      <section class="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <MetricCard
          v-for="metric in primaryMetrics"
          :key="metric.id"
          :metric="metric"
        />
      </section>

      <!-- Main Charts -->
<section v-if="hasData" class="grid grid-cols-1 lg:grid-cols-2 gap-4">
  <!-- Line / Bar / Area chart (toggleable) -->
  <div class="glass-card rounded-xl p-4 flex flex-col gap-2">
    <div class="flex items-center justify-between">
      <p class="text-xs font-mono text-slate-500 uppercase tracking-widest">CPU & Memory</p>
      <span class="text-xs font-mono text-slate-600">{{ store.timeRange }}</span>
    </div>
    <div class="h-40 sm:h-56">
      <component
        :is="currentChartComponent"
        :labels="store.chartLabels"
        :datasets="cpuMemDatasets"
      />
    </div>
  </div>

  <!-- Area chart — Network / Requests -->
  <div class="glass-card rounded-xl p-4 flex flex-col gap-2">
    <p class="text-xs font-mono text-slate-500 uppercase tracking-widest">Network & Requests</p>
    <div class="h-40 sm:h-56">
      <AreaChart :labels="store.chartLabels" :datasets="networkDatasets" />
    </div>
  </div>

  <!-- Bar chart — Errors & Latency -->
  <div class="glass-card rounded-xl p-4 flex flex-col gap-2">
    <p class="text-xs font-mono text-slate-500 uppercase tracking-widest">Error Rate & Latency</p>
    <div class="h-40 sm:h-56">
      <BarChart :labels="store.chartLabels" :datasets="errorDatasets" />
    </div>
  </div>

  <!-- Gauge panel -->
  <div class="glass-card rounded-xl p-4">
    <p class="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">Live Gauges</p>
    <div class="grid grid-cols-2 gap-2">
      <div class="h-32" v-for="g in gauges" :key="g.name">
        <GaugeChart :value="g.value" :name="g.name" :color="g.color" />
      </div>
    </div>
  </div>
</section>

<!-- Skeleton shown before first data arrives -->
<section v-else class="grid grid-cols-1 lg:grid-cols-2 gap-4">
  <div
    v-for="i in 4"
    :key="i"
    class="glass-card rounded-xl p-4 flex flex-col gap-3"
  >
    <SkeletonLoader class="h-4 w-32" />
    <SkeletonLoader class="h-40 sm:h-56 w-full" />
  </div>
</section>

      <!-- Activity Feed -->
      <section>
        <ActivityFeed :feed="store.activityFeed" />
      </section>

      <!-- Error banner -->
      <Transition name="fade-in">
        <div
          v-if="store.error"
          class="fixed bottom-4 right-4 bg-red-950 border border-red-700 rounded-lg px-4 py-3 text-sm font-mono text-red-300 max-w-sm shadow-xl"
        >
          ⚠ {{ store.error }}
          <button @click="store.setError(null)" class="ml-3 text-red-500 hover:text-red-300">✕</button>
        </div>
      </Transition>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useDashboardStore } from './stores';
import { useDataStream } from './composables/useDataStream';
import { useChartOptions } from './composables/useChartOptions';
import type { ChartDataset } from './types';
import SkeletonLoader from './components/ui/SkeletonLoader.vue';

// Components
import ConnectionBanner from './components/ui/ConnectionBanner.vue';
import DashboardHeader  from './components/dashboard/DashboardHeader.vue';
import ControlPanel     from './components/dashboard/ControlPanel.vue';
import MetricCard       from './components/dashboard/MetricCard.vue';
import ActivityFeed     from './components/dashboard/ActivityFeed.vue';
import LineChart        from './components/charts/LineChart.vue';
import BarChart         from './components/charts/BarChart.vue';
import AreaChart        from './components/charts/AreaChart.vue';
import GaugeChart       from './components/charts/GaugeChart.vue';

const store = useDashboardStore();
const hasData = computed(() => store.metrics.cpu.history.length > 0);
const dataStream = useDataStream();
const { COLORS } = useChartOptions();

// Auto-start stream on mount
onMounted(() => dataStream.startStream());

// Chart component map
const currentChartComponent = computed(() => ({
  line: LineChart,
  bar:  BarChart,
  area: AreaChart,
}[store.chartType]));

// Primary metric cards (top 4)
const primaryMetrics = computed(() =>
  ['cpu','memory','latency','requests'].map(k => store.metrics[k])
);

// CPU + Memory line datasets
const cpuMemDatasets = computed((): ChartDataset[] => {
  const pts = store.visiblePoints;
  return [
    {
      name: 'CPU',
      data: store.metrics.cpu.history.slice(-pts).map(p => parseFloat(p.value.toFixed(2))),
      color: COLORS.cpu,
      visible: datasetVisibility.value.cpu,
    },
    {
      name: 'Memory',
      data: store.metrics.memory.history.slice(-pts).map(p => parseFloat(p.value.toFixed(2))),
      color: COLORS.memory,
      visible: datasetVisibility.value.memory,
    },
  ];
});

const networkDatasets = computed((): ChartDataset[] => {
  const pts = store.visiblePoints;
  return [
    {
      name: 'Network MB/s',
      data: store.metrics.network.history.slice(-pts).map(p => parseFloat(p.value.toFixed(2))),
      color: COLORS.network,
      visible: datasetVisibility.value.network,
    },
    {
      name: 'Requests/sec ÷10',
      data: store.metrics.requests.history.slice(-pts).map(p => parseFloat((p.value / 10).toFixed(1))),
      color: COLORS.requests,
      visible: datasetVisibility.value.requests,
    },
  ];
});

const errorDatasets = computed((): ChartDataset[] => {
  const pts = store.visiblePoints;
  return [
    {
      name: 'Error Rate %',
      data: store.metrics.errorRate.history.slice(-pts).map(p => parseFloat(p.value.toFixed(2))),
      color: COLORS.errors,
      visible: datasetVisibility.value.errorRate,
    },
    {
      name: 'Latency ÷10 ms',
      data: store.metrics.latency.history.slice(-pts).map(p => parseFloat((p.value / 10).toFixed(1))),
      color: COLORS.latency,
      visible: datasetVisibility.value.latency,
    },
  ];
});

// Gauges
const gauges = computed(() => [
  { name: 'CPU',    value: parseFloat(store.metrics.cpu.value.toFixed(1)),    color: COLORS.cpu },
  { name: 'Memory', value: parseFloat(store.metrics.memory.value.toFixed(1)), color: COLORS.memory },
  { name: 'Disk',   value: parseFloat(store.metrics.disk.value.toFixed(1)),   color: COLORS.disk },
  { name: 'Errors', value: parseFloat(Math.min(100, store.metrics.errorRate.value * 6.67).toFixed(1)), color: COLORS.errors },
]);

function handleIntervalChange(ms: number) {
  store.setStreamInterval(ms);
  dataStream.startStream(); // restart with new interval
}
</script>