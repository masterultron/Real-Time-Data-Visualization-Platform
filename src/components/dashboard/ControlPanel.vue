<template>
  <div class="glass-card rounded-xl px-4 py-3 flex flex-col gap-3">
    <!-- Row 1: main controls -->
    <div class="flex flex-wrap items-center gap-3">
      <!-- Stream toggle -->
      <button
        @click="emit('toggleStream')"
        :class="[
          'flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-mono font-medium transition-all duration-200',
          isStreaming
            ? 'bg-red-900/40 border border-red-700/60 text-red-400 hover:bg-red-900/60'
            : 'bg-brand-900/40 border border-brand-700/60 text-brand-400 hover:bg-brand-900/60'
        ]"
      >
        <span :class="isStreaming ? 'live-indicator' : ''">{{ isStreaming ? '⏸' : '▶' }}</span>
        {{ isStreaming ? 'Pause' : 'Resume' }}
      </button>

      <!-- Time range -->
      <div class="flex items-center gap-1 bg-surface-700/50 rounded-lg p-1">
        <button
          v-for="range in timeRanges"
          :key="range.value"
          @click="emit('setTimeRange', range.value)"
          :class="[
            'px-3 py-1 rounded text-xs font-mono transition-colors',
            currentRange === range.value
              ? 'bg-surface-500 text-slate-200'
              : 'text-slate-500 hover:text-slate-300'
          ]"
        >
          {{ range.label }}
        </button>
      </div>

      <!-- Chart type -->
      <div class="flex items-center gap-1 bg-surface-700/50 rounded-lg p-1">
        <button
          v-for="ct in chartTypes"
          :key="ct.value"
          @click="emit('setChartType', ct.value)"
          :class="[
            'px-3 py-1 rounded text-xs font-mono transition-colors',
            currentChartType === ct.value
              ? 'bg-brand-800/60 text-brand-300'
              : 'text-slate-500 hover:text-slate-300'
          ]"
        >
          {{ ct.label }}
        </button>
      </div>

      <!-- Speed -->
      <div class="flex items-center gap-2 ml-auto">
        <span class="text-xs font-mono text-slate-600 hidden sm:block">Speed</span>
        <select
          :value="streamInterval"
          @change="emit('setInterval', +($event.target as HTMLSelectElement).value)"
          class="text-xs font-mono bg-surface-700 text-slate-400 border border-surface-500 rounded px-2 py-1 focus:outline-none focus:border-brand-700"
        >
          <option value="400">Fast (400ms)</option>
          <option value="800">Normal (800ms)</option>
          <option value="1500">Slow (1.5s)</option>
          <option value="3000">Crawl (3s)</option>
        </select>
      </div>

      <!-- Clear -->
      <button
        @click="emit('clearHistory')"
        class="text-xs font-mono text-slate-600 hover:text-red-400 transition-colors px-2 py-1 rounded border border-transparent hover:border-red-800/40"
      >
        Clear
      </button>
    </div>

    <!-- Row 2: dataset toggles -->
    <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-surface-600/40">
      <span class="text-xs font-mono text-slate-600">Datasets:</span>
      <button
        v-for="ds in datasets"
        :key="ds.key"
        @click="emit('toggleDataset', ds.key)"
        class="flex items-center gap-1.5 text-xs font-mono px-2 py-0.5 rounded border transition-all duration-150"
        :style="ds.active
          ? { borderColor: ds.color, color: ds.color, backgroundColor: ds.color + '18' }
          : { borderColor: '#334155', color: '#475569', backgroundColor: 'transparent' }
        "
      >
        <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: ds.active ? ds.color : '#475569' }" />
        {{ ds.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TimeRange, ChartType } from '../../types';

defineProps<{
  isStreaming: boolean;
  currentRange: TimeRange;
  currentChartType: ChartType;
  streamInterval: number;
  datasets: { key: string; label: string; color: string; active: boolean }[];
}>();

const emit = defineEmits<{
  toggleStream: [];
  setTimeRange: [range: TimeRange];
  setChartType: [type: ChartType];
  setInterval: [ms: number];
  clearHistory: [];
  toggleDataset: [key: string];
}>();

const timeRanges: { label: string; value: TimeRange }[] = [
  { label: '1m',  value: '1m'  },
  { label: '5m',  value: '5m'  },
  { label: '15m', value: '15m' },
  { label: '1h',  value: '1h'  },
];

const chartTypes: { label: string; value: ChartType }[] = [
  { label: '~  Line', value: 'line' },
  { label: '▐  Bar',  value: 'bar'  },
  { label: '⬡  Area', value: 'area' },
];
</script>