<template>
  <header class="flex items-center justify-between px-6 py-4 border-b border-surface-600/40">
    <div class="flex items-center gap-3">
      <!-- Logo mark -->
      <div class="w-8 h-8 rounded-lg bg-brand-700/30 border border-brand-700/50 flex items-center justify-center">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 12 L5 6 L8 9 L11 4 L14 8" stroke="#16b374" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div>
        <h1 class="text-sm font-semibold tracking-tight text-slate-200">PulseBoard</h1>
        <p class="text-xs font-mono text-slate-600">real-time ops monitor</p>
      </div>
    </div>

    <div class="flex items-center gap-4">
      <!-- Last updated -->
      <span v-if="lastUpdated" class="text-xs font-mono text-slate-600 hidden sm:block">
        updated {{ formatRelativeTime(lastUpdated) }}
      </span>

      <!-- Alerts -->
      <div class="flex items-center gap-2">
        <span v-if="criticalCount > 0" class="flex items-center gap-1 text-xs font-mono text-red-400">
          <span class="live-indicator">●</span> {{ criticalCount }} critical
        </span>
        <span v-if="warningCount > 0" class="text-xs font-mono text-amber-400">
          ▲ {{ warningCount }} warnings
        </span>
      </div>

      <!-- Connection status -->
      <div class="flex items-center gap-1.5">
        <span :class="['w-2 h-2 rounded-full', isConnected ? 'bg-brand-500 live-indicator' : 'bg-red-500']" />
        <span class="text-xs font-mono" :class="isConnected ? 'text-brand-400' : 'text-red-400'">
          {{ isConnected ? 'LIVE' : 'OFFLINE' }}
        </span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { formatRelativeTime } from '../../utils/formatters';

defineProps<{
  isConnected: boolean;
  lastUpdated: number | null;
  criticalCount: number;
  warningCount: number;
}>();
</script>