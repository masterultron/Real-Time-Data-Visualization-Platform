<template>
  <div class="glass-card rounded-xl p-4 flex flex-col gap-3 hover:border-brand-700/60 transition-colors duration-200">
    <!-- Header -->
    <div class="flex items-start justify-between">
      <div>
        <p class="text-xs font-mono text-slate-500 uppercase tracking-widest">{{ metric.name }}</p>
        <p class="text-2xl font-mono font-semibold mt-1 tabular-nums transition-all duration-300">
          {{ formatValue(metric.value, metric.unit) }}
        </p>
      </div>
      <span
        :class="[
          'text-xs font-mono px-1.5 py-0.5 rounded flex items-center gap-1',
          metric.trend === 'up'   ? 'text-red-400 bg-red-950/40'   :
          metric.trend === 'down' ? 'text-green-400 bg-green-950/40' :
          'text-slate-500 bg-slate-800/40'
        ]"
      >
        {{ metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '—' }}
        {{ Math.abs(metric.delta).toFixed(1) }}
      </span>
    </div>

    <!-- Mini sparkline via inline canvas gauge -->
    <div class="h-1.5 rounded-full bg-surface-600 overflow-hidden">
      <div
        class="h-full rounded-full transition-all duration-500"
        :class="barColor"
        :style="{ width: `${barWidth}%` }"
      />
    </div>

    <!-- Min / Max -->
    <div class="flex justify-between text-xs font-mono text-slate-600">
      <span>min {{ metric.min === Infinity ? '—' : metric.min.toFixed(1) }}</span>
      <span>max {{ metric.max === -Infinity ? '—' : metric.max.toFixed(1) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { SystemMetric } from '../../types';
import { formatValue } from '../../utils/formatters';

const props = defineProps<{ metric: SystemMetric }>();

const barWidth = computed(() => {
  const { value, unit } = props.metric;
  if (unit === '%') return Math.min(100, value);
  if (unit === 'ms') return Math.min(100, (value / 500) * 100);
  if (unit === 'req/s') return Math.min(100, (value / 2000) * 100);
  return Math.min(100, (value / 2000) * 100);
});

const barColor = computed(() => {
  const w = barWidth.value;
  if (w >= 90) return 'bg-red-500';
  if (w >= 75) return 'bg-amber-500';
  return 'bg-brand-500';
});
</script>