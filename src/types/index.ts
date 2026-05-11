export type Severity = 'info' | 'warning' | 'critical' | 'success';

export type ChartType = 'line' | 'bar' | 'area';

export type TimeRange = '1m' | '5m' | '15m' | '1h';

export interface MetricPoint {
  timestamp: number;
  value: number;
}

export interface SystemMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  delta: number;
  history: MetricPoint[];
  min: number;
  max: number;
  threshold: number;
}

export interface ActivityEvent {
  id: string;
  timestamp: number;
  severity: Severity;
  service: string;
  message: string;
  value?: number;
}

export interface StreamPayload {
  timestamp: number;
  cpu: number;
  memory: number;
  network: number;
  disk: number;
  requestsPerSec: number;
  errorRate: number;
  latency: number;
  activeConnections: number;
}

export interface DashboardState {
  isStreaming: boolean;
  isConnected: boolean;
  timeRange: TimeRange;
  chartType: ChartType;
  activeMetrics: string[];
  streamInterval: number;
  lastUpdated: number | null;
  error: string | null;
}

export interface ChartDataset {
  name: string;
  data: number[];
  color: string;
  visible: boolean;
}