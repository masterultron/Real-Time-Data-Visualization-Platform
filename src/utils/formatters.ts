import { format, formatDistanceToNow } from 'date-fns';

export function formatTimestamp(ts: number, pattern = 'HH:mm:ss'): string {
  return format(new Date(ts), pattern);
}

export function formatRelativeTime(ts: number): string {
  return formatDistanceToNow(new Date(ts), { addSuffix: true });
}

export function formatValue(value: number, unit: string): string {
  if (unit === '%') return `${value.toFixed(1)}%`;
  if (unit === 'ms') return `${value.toFixed(0)}ms`;
  if (unit === 'MB/s') return `${value.toFixed(2)} MB/s`;
  if (unit === 'req/s') return `${value.toFixed(0)} req/s`;
  return `${value.toFixed(2)} ${unit}`;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toFixed(0);
}