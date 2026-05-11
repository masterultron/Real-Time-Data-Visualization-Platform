<template>
  <div class="glass-card rounded-xl flex flex-col h-full overflow-hidden">
    <!-- Header -->
    <div class="flex items-center justify-between px-4 py-3 border-b border-surface-600/50">
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium text-slate-300">Activity Feed</span>
        <span class="text-xs font-mono bg-surface-600 text-slate-400 px-1.5 py-0.5 rounded">
          {{ feed.length }}
        </span>
      </div>
      <div class="flex gap-2">
        <button
          v-for="sev in severities"
          :key="sev"
          @click="toggleFilter(sev)"
          :class="[
            'text-xs font-mono px-2 py-0.5 rounded border transition-colors',
            activeFilters.includes(sev)
              ? 'border-brand-700 bg-brand-900/40 text-brand-400'
              : 'border-surface-500 text-slate-600 hover:border-slate-500'
          ]"
        >
          {{ sev }}
        </button>
        <button
          @click="searchOpen = !searchOpen"
          class="text-xs font-mono px-2 py-0.5 rounded border border-surface-500 text-slate-500 hover:text-slate-300 transition-colors"
        >
          {{ searchOpen ? '✕' : '⌕' }}
        </button>
      </div>
    </div>

    <!-- Search -->
    <Transition name="search">
      <div v-if="searchOpen" class="px-4 py-2 border-b border-surface-600/30">
        <input
          v-model="searchQuery"
          placeholder="Filter events…"
          class="w-full text-xs font-mono bg-surface-700 text-slate-300 rounded px-3 py-1.5 border border-surface-600 focus:border-brand-700 focus:outline-none placeholder:text-slate-600"
        />
      </div>
    </Transition>

    <!-- Feed -->
    <div
      ref="feedEl"
      class="flex-1 overflow-y-auto divide-y divide-surface-700/30 scroll-smooth"
      style="max-height: 380px"
    >
      <TransitionGroup name="feed-item">
        <div
          v-for="event in filteredFeed"
          :key="event.id"
          class="px-4 py-2.5 flex items-start gap-3 hover:bg-surface-700/30 transition-colors cursor-default"
        >
          <StatusBadge :severity="event.severity" class="mt-0.5 shrink-0">
            {{ event.severity }}
          </StatusBadge>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-mono text-brand-400 shrink-0">{{ event.service }}</span>
              <span class="text-xs font-mono text-slate-600">{{ formatRelativeTime(event.timestamp) }}</span>
            </div>
            <p class="text-xs text-slate-300 mt-0.5 truncate">{{ event.message }}</p>
          </div>
          <span v-if="event.value !== undefined" class="text-xs font-mono text-slate-500 shrink-0">
            {{ event.value.toFixed(1) }}
          </span>
        </div>
      </TransitionGroup>

      <div v-if="filteredFeed.length === 0" class="flex items-center justify-center py-12 text-slate-600 text-sm font-mono">
        No events match filter
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { ActivityEvent, Severity } from '../../types';
import StatusBadge from '../ui/StatusBadge.vue';
import { formatRelativeTime } from '../../utils/formatters';

const props = defineProps<{ feed: ActivityEvent[] }>();

const severities: Severity[] = ['critical','warning','success','info'];
const activeFilters = ref<Severity[]>([]);
const searchQuery = ref('');
const searchOpen = ref(false);
const feedEl = ref<HTMLElement>();

function toggleFilter(sev: Severity) {
  const idx = activeFilters.value.indexOf(sev);
  if (idx > -1) activeFilters.value.splice(idx, 1);
  else activeFilters.value.push(sev);
}

const filteredFeed = computed(() => {
  let items = props.feed;
  if (activeFilters.value.length)
    items = items.filter(e => activeFilters.value.includes(e.severity));
  if (searchQuery.value.trim())
    items = items.filter(e =>
      e.message.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      e.service.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
  return items.slice(0, 80); // virtualize top 80 for perf
});
</script>

<style scoped>
.feed-item-enter-active { transition: all 0.25s ease-out; }
.feed-item-enter-from   { opacity: 0; transform: translateY(-8px); }
.search-enter-active, .search-leave-active { transition: max-height 0.2s ease, opacity 0.2s; overflow: hidden; }
.search-enter-from, .search-leave-to { max-height: 0; opacity: 0; }
.search-enter-to, .search-leave-from { max-height: 80px; opacity: 1; }
</style>