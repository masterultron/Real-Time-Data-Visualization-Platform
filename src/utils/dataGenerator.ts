import { v4 as uuidv4 } from 'uuid';
import type { StreamPayload, ActivityEvent, Severity } from '../types';
import { clampValue } from './validators';

// Smooth random walk — avoids jarring jumps
function walk(current: number, min: number, max: number, step: number): number {
  const delta = (Math.random() - 0.5) * step * 2;
  return clampValue(current + delta, min, max);
}

let _state = {
  cpu: 35, memory: 52, network: 12, disk: 68,
  rps: 420, errorRate: 0.8, latency: 45, connections: 230,
};

export function generateStreamPayload(): StreamPayload {
  _state = {
    cpu:         walk(_state.cpu,         5,   98,  4),
    memory:      walk(_state.memory,      30,  92,  2),
    network:     walk(_state.network,     0.5, 100, 6),
    disk:        walk(_state.disk,        20,  95,  1),
    rps:         walk(_state.rps,         50, 2000, 80),
    errorRate:   walk(_state.errorRate,   0,   15,  0.5),
    latency:     walk(_state.latency,     5,  500,  15),
    connections: walk(_state.connections, 10, 2000, 50),
  };

  return {
    timestamp:         Date.now(),
    cpu:               parseFloat(_state.cpu.toFixed(2)),
    memory:            parseFloat(_state.memory.toFixed(2)),
    network:           parseFloat(_state.network.toFixed(2)),
    disk:              parseFloat(_state.disk.toFixed(2)),
    requestsPerSec:    parseFloat(_state.rps.toFixed(0)),
    errorRate:         parseFloat(_state.errorRate.toFixed(2)),
    latency:           parseFloat(_state.latency.toFixed(0)),
    activeConnections: parseFloat(_state.connections.toFixed(0)),
  };
}

const SERVICES = ['api-gateway','auth-service','db-primary','cache','worker','cdn','payment-svc'];
const MESSAGES: Record<Severity, string[]> = {
  info:     ['Health check passed', 'Deployment completed', 'Cache warmed', 'Config reloaded'],
  warning:  ['High memory usage detected', 'Slow query >500ms', 'Rate limit approaching', 'Disk usage >80%'],
  critical: ['Service unreachable', 'Error rate spike', 'OOM kill', 'Connection pool exhausted'],
  success:  ['Auto-scaling triggered', 'Incident resolved', 'Backup completed', 'Recovery successful'],
};

export function generateActivityEvent(): ActivityEvent {
  const roll = Math.random();
  const severity: Severity =
    roll < 0.05 ? 'critical' :
    roll < 0.20 ? 'warning'  :
    roll < 0.35 ? 'success'  : 'info';

  const msgs = MESSAGES[severity];
  const service = SERVICES[Math.floor(Math.random() * SERVICES.length)];
  const message = msgs[Math.floor(Math.random() * msgs.length)];

  return {
    id:        uuidv4(),
    timestamp: Date.now(),
    severity,
    service:   sanitizeService(service),
    message,
    value:     Math.random() > 0.5 ? parseFloat((Math.random() * 100).toFixed(2)) : undefined,
  };
}

function sanitizeService(s: string): string {
  return s.replace(/[^a-z0-9\-]/gi, '');
}