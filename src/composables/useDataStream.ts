import { ref, onUnmounted } from 'vue';
import { useDashboardStore } from '../stores/dashboardStore';
import { generateStreamPayload, generateActivityEvent } from '../utils/dataGenerator';
import { isValidPayload } from '../utils/validators';

export function useDataStream() {
  const store = useDashboardStore();
  const intervalId = ref<ReturnType<typeof setInterval> | null>(null);
  const activityIntervalId = ref<ReturnType<typeof setInterval> | null>(null);

  function startStream() {
    stopStream();
    store.setConnected(true);
    store.setError(null);

    // Main metric stream — fires every `streamInterval` ms
    intervalId.value = setInterval(() => {
      if (!store.isStreaming) return;
      try {
        const payload = generateStreamPayload();
        if (!isValidPayload(payload)) throw new Error('Invalid payload shape');
        store.pushMetrics(payload);
      } catch (e) {
        store.setError((e as Error).message);
      }
    }, store.streamInterval);

    // Activity feed — less frequent
    activityIntervalId.value = setInterval(() => {
      if (!store.isStreaming) return;
      try {
        const event = generateActivityEvent();
        store.pushActivity(event);
      } catch {
        // Silent — activity feed failures are non-critical
      }
    }, 1800);
  }

  function stopStream() {
    if (intervalId.value) { clearInterval(intervalId.value); intervalId.value = null; }
    if (activityIntervalId.value) { clearInterval(activityIntervalId.value); activityIntervalId.value = null; }
  }

  function toggleStream() {
    if (store.isStreaming) {
      store.setStreaming(false);
    } else {
      store.setStreaming(true);
      startStream();
    }
  }

  // Cleanup on unmount — prevents memory leaks
  onUnmounted(() => stopStream());

  return { startStream, stopStream, toggleStream };
}