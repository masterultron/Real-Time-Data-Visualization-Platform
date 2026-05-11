<template>
  <header class="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-surface-600/40">
    <div class="flex items-center gap-3">
      <!-- Logo mark -->
      <div class="w-8 h-8 rounded-lg bg-brand-700/30 border border-brand-700/50 flex items-center justify-center shrink-0">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 12 L5 6 L8 9 L11 4 L14 8" stroke="#16b374" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div>
        <h1 class="text-sm font-semibold tracking-tight text-slate-200">PulseBoard</h1>
        <p class="text-xs font-mono text-slate-600 hidden sm:block">real-time ops monitor</p>
      </div>
    </div>

    <div class="flex items-center gap-2 sm:gap-4">
      <!-- Last updated — desktop only -->
      <span v-if="lastUpdated" class="text-xs font-mono text-slate-600 hidden lg:block">
        updated {{ formatRelativeTime(lastUpdated) }}
      </span>

      <!-- Alert counts -->
      <div class="items-center gap-2 hidden sm:flex">
        <span v-if="criticalCount > 0" class="flex items-center gap-1 text-xs font-mono text-red-400">
          <span class="live-indicator">●</span> {{ criticalCount }}
        </span>
        <span v-if="warningCount > 0" class="text-xs font-mono text-amber-400">
          ▲ {{ warningCount }}
        </span>
      </div>

      <!-- Dark / Light toggle -->
      <button
        @click="toggleTheme"
        class="text-xs font-mono px-2 py-1 rounded border border-surface-500 text-slate-500 hover:text-slate-300 hover:border-slate-500 transition-colors"
        :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
      >
        {{ isDark ? '☀' : '☾' }}
      </button>

      <!-- Connection status -->
      <div class="flex items-center gap-1.5">
        <span :class="['w-2 h-2 rounded-full shrink-0', isConnected ? 'bg-brand-500 live-indicator' : 'bg-red-500']" />
        <span class="text-xs font-mono hidden sm:block" :class="isConnected ? 'text-brand-400' : 'text-red-400'">
          {{ isConnected ? 'LIVE' : 'OFFLINE' }}
        </span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { formatRelativeTime } from '../../utils/formatters';

defineProps<{
  isConnected: boolean;
  lastUpdated: number | null;
  criticalCount: number;
  warningCount: number;
}>();

const isDark = ref(true);

onMounted(() => {
  // Default to dark mode
  document.documentElement.classList.add('dark');
});

function toggleTheme() {
  isDark.value = !isDark.value;
  document.documentElement.classList.toggle('dark', isDark.value);
  // Persist preference
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light');
}
</script>