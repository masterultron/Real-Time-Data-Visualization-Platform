<template>
  <Transition name="banner">
    <div
      v-if="show"
      class="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-2 py-2 text-sm font-mono"
      :class="connected ? 'bg-brand-600/90 text-white' : 'bg-red-700/90 text-white'"
    >
      <span :class="['w-2 h-2 rounded-full shrink-0', connected ? 'bg-white live-indicator' : 'bg-red-200']" />
      <span v-if="connected">Stream connected</span>
      <span v-else>
        Stream disconnected — reconnecting in
        <span class="font-bold tabular-nums">{{ countdown }}s</span>…
      </span>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue';

const props = defineProps<{ connected: boolean }>();
const show = ref(false);
const countdown = ref(5);
let hideTimer: ReturnType<typeof setTimeout> | null = null;
let countdownTimer: ReturnType<typeof setInterval> | null = null;

function clearTimers() {
  if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
}

watch(() => props.connected, (val) => {
  clearTimers();
  show.value = true;

  if (val) {
    // Connected — hide after 2s
    hideTimer = setTimeout(() => { show.value = false; }, 2000);
  } else {
    // Disconnected — show countdown
    countdown.value = 5;
    countdownTimer = setInterval(() => {
      countdown.value--;
      if (countdown.value <= 0) {
        clearTimers();
        countdown.value = 5;
      }
    }, 1000);
  }
}, { immediate: true });

onUnmounted(() => clearTimers());
</script>

<style scoped>
.banner-enter-active, .banner-leave-active { transition: transform 0.3s ease, opacity 0.3s; }
.banner-enter-from, .banner-leave-to { transform: translateY(-100%); opacity: 0; }
</style>