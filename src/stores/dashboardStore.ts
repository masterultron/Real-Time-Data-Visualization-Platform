import { defineStore } from 'pinia';
import { ref, computed, shallowRef } from 'vue';
import type {
  SystemMetric, ActivityEvent, StreamPayload,
  DashboardState, TimeRange, ChartType, MetricPoint,
} from '../types';

const MAX_HISTORY = 300; // max data points kept in memory
const MAX_ACTIVITY = 200;

const timeRangeToPoints: Record<TimeRange, number> = {
  '1m': 60, '5m': 300, '15m': 900, '1h': 3600,
};

export const useDashboardStore = defineStore('dashboard', () => {
  // ── State ──────────────────────────────────────────────────────────────
  const isStreaming = ref(true);
  const isConnected = ref(false);
  const timeRange   = ref<TimeRange>('5m');
  const chartType   = ref<ChartType>('line');
  const streamInterval = ref(800); // ms between updates
  const lastUpdated = ref<number | null>(null);
  const error       = ref<string | null>(null);

  // Using shallowRef for large arrays — avoids deep reactivity overhead
  const activityFeed = shallowRef<ActivityEvent[]>([]);

  const metrics = ref<Record<string, SystemMetric>>({
    cpu:         createMetric('cpu',         'CPU Usage',       '%',     80),
    memory:      createMetric('memory',      'Memory',          '%',     85),
    network:     createMetric('network',     'Network I/O',     'MB/s',  80),
    disk:        createMetric('disk',        'Disk Usage',      '%',     90),
    requests:    createMetric('requests',    'Requests/sec',    'req/s', 1500),
    errorRate:   createMetric('errorRate',   'Error Rate',      '%',     10),
    latency:     createMetric('latency',     'Latency',         'ms',    200),
    connections: createMetric('connections', 'Connections',     '',      1800),
  });

  // ── Computed ───────────────────────────────────────────────────────────
  const visiblePoints = computed(() => {
    const tr = timeRange.value;
    return Math.min(timeRangeToPoints[tr], MAX_HISTORY);
  });

  const criticalCount = computed(() =>
    activityFeed.value.filter(e => e.severity === 'critical').length
  );

  const warningCount = computed(() =>
    activityFeed.value.filter(e => e.severity === 'warning').length
  );

  const chartLabels = computed(() => {
    const cpu = metrics.value.cpu;
    return cpu.history
      .slice(-visiblePoints.value)
      .map(p => new Date(p.timestamp).toLocaleTimeString('en-US', { hour12: false }));
  });

  // ── Actions ────────────────────────────────────────────────────────────
  function pushMetrics(payload: StreamPayload) {
    const ts = payload.timestamp;
    const updates: Record<string, number> = {
      cpu:         payload.cpu,
      memory:      payload.memory,
      network:     payload.network,
      disk:        payload.disk,
      requests:    payload.requestsPerSec,
      errorRate:   payload.errorRate,
      latency:     payload.latency,
      connections: payload.activeConnections,
    };

    for (const [key, value] of Object.entries(updates)) {
      const metric = metrics.value[key];
      if (!metric) continue;

      const point: MetricPoint = { timestamp: ts, value };
      const history = [...metric.history, point].slice(-MAX_HISTORY);
      const prev = metric.value;
      const delta = value - prev;

      metrics.value[key] = {
        ...metric,
        value,
        delta: parseFloat(delta.toFixed(2)),
        trend: delta > 0.1 ? 'up' : delta < -0.1 ? 'down' : 'stable',
        history,
        min: Math.min(metric.min, value),
        max: Math.max(metric.max, value),
      };
    }

    lastUpdated.value = ts;
  }

  function pushActivity(event: ActivityEvent) {
    // Prepend and cap — newest first
    activityFeed.value = [event, ...activityFeed.value].slice(0, MAX_ACTIVITY);
  }

  function setStreaming(val: boolean) { isStreaming.value = val; }
  function setConnected(val: boolean) { isConnected.value = val; }
  function setTimeRange(val: TimeRange) { timeRange.value = val; }
  function setChartType(val: ChartType) { chartType.value = val; }
  function setError(val: string | null) { error.value = val; }
  function setStreamInterval(val: number) { streamInterval.value = val; }

  function clearHistory() {
    for (const key of Object.keys(metrics.value)) {
      metrics.value[key] = { ...metrics.value[key], history: [] };
    }
    activityFeed.value = [];
  }

  return {
    // state
    isStreaming, isConnected, timeRange, chartType,
    streamInterval, lastUpdated, error, activityFeed, metrics,
    // computed
    visiblePoints, criticalCount, warningCount, chartLabels,
    // actions
    pushMetrics, pushActivity, setStreaming, setConnected,
    setTimeRange, setChartType, setError, setStreamInterval, clearHistory,
  };
});

// ── Helpers ──────────────────────────────────────────────────────────────
function createMetric(
  id: string, name: string, unit: string, threshold: number
): SystemMetric {
  return {
    id, name, unit, threshold,
    value: 0, delta: 0,
    trend: 'stable',
    history: [],
    min: Infinity,
    max: -Infinity,
  };
}