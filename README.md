# PulseBoard — Real-Time Data Visualization Platform

A production-grade real-time analytics dashboard built with Vue 3 + TypeScript.

## 🚀 Setup

```bash
npm install
npm run dev       # development
npm run build     # production build
npm run preview   # preview production build
```

## 🏗 Architecture
src/
├── components/    # Reusable UI & chart components
├── composables/   # Shared logic (data stream, chart opts, throttle)
├── stores/        # Pinia centralized state
├── types/         # TypeScript interfaces
└── utils/         # Formatters, validators, data generator

## 📊 State Management

Pinia store (`dashboardStore.ts`) holds all metric history and activity
events using `shallowRef` for large arrays to avoid deep reactivity overhead.
Max 300 data points per metric are kept in memory (circular buffer via `.slice`).

## ⚡ Rendering Optimizations

- `shallowRef` for activity feed array — prevents deep Vue tracking
- ECharts `update-options: { notMerge: false }` — diffs chart state instead of full redraw
- `computed` datasets only recalculate when store values change
- `TransitionGroup` with CSS only (no JS animation) for feed items
- Code splitting: echarts, vendor, utils in separate chunks

## 📡 Data Streaming

Mocked streaming generator using a random-walk algorithm per metric for
realistic smooth curves. Two setInterval loops:
- **Metrics**: configurable 400ms–3000ms interval
- **Activity feed**: fixed 1800ms interval
Both are cleaned up in `onUnmounted` to prevent memory leaks.

## ⚖️ Trade-offs

- Used ECharts over D3 for built-in Vue integration and performance on canvas
- Mocked data vs real WebSocket: production would swap `dataGenerator.ts` for a WS client
- `MAX_HISTORY = 300` caps memory use; `visiblePoints` slices for display
- Activity feed capped at 200 events with top-80 render virtualization

## 🌐 Deployment

Deployed on Netlify. `netlify.toml` handles build config and SPA redirects.