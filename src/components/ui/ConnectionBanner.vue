<template>
  <Transition name="banner">
    <div
      v-if="show"
      class="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-2 py-2 text-sm font-mono"
      :class="connected ? 'bg-brand-600/90 text-white' : 'bg-red-700/90 text-white'"
    >
      <span :class="['w-2 h-2 rounded-full', connected ? 'bg-white live-indicator' : 'bg-red-200']" />
      {{ connected ? 'Stream connected' : 'Stream disconnected — reconnecting…' }}
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ connected: boolean }>();
const show = ref(false);

watch(() => props.connected, (val) => {
  show.value = true;
  setTimeout(() => { show.value = false; }, val ? 2000 : 99999);
}, { immediate: true });
</script>

<style scoped>
.banner-enter-active, .banner-leave-active { transition: transform 0.3s ease, opacity 0.3s; }
.banner-enter-from, .banner-leave-to { transform: translateY(-100%); opacity: 0; }
</style>