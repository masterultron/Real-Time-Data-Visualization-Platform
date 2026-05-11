import type { StreamPayload } from '../types';

export function isValidPayload(data: unknown): data is StreamPayload {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  const requiredKeys: (keyof StreamPayload)[] = [
    'timestamp','cpu','memory','network','disk',
    'requestsPerSec','errorRate','latency','activeConnections'
  ];
  return requiredKeys.every(k => typeof d[k] === 'number' && isFinite(d[k] as number));
}

export function clampValue(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function sanitizeString(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[<>&"']/g, c =>
    ({ '<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":"&#39;" }[c] ?? c)
  );
}