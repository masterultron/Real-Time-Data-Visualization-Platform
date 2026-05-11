import { ref, onUnmounted } from 'vue';
import { useDashboardStore } from '../stores/dashboardStore';
import { generateStreamPayload, generateActivityEvent } from '../utils/dataGenerator';
import { isValidPayload } from '../utils/validators';
import { useThrottle } from './useThrottle';

export function useDataStream() {
  const store = useDashboardStore();
  const intervalId = ref<ReturnType<typeof setInterval> | null>(null);
  const activityIntervalId = ref<ReturnType<typeof setInterval> | null>(null);

  const throttledPush = useThrottle((payload: never) => {
    store.pushMetrics(payload);
  }, 200);

  function startStream() {
    stopStream();
    store.setConnected(true);
    store.setError(null);

    intervalId.value = setInterval(() => {
      if (!store.isStreaming) return;
      try {
        const payload = generateStreamPayload();
        if (!isValidPayload(payload)) throw new Error('Invalid payload shape');
        throttledPush(payload as never);
      } catch (e) {
        store.setError((e as Error).message);
      }
    }, store.streamInterval);

    activityIntervalId.value = setInterval(() => {
      if (!store.isStreaming) return;
      try {
        const event = generateActivityEvent();
        store.pushActivity(event);
      } catch {
        // Silent — non-critical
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

  onUnmounted(() => stopStream());

  return { startStream, stopStream, toggleStream };
}