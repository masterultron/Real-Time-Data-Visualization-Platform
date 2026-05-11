import { computed } from 'vue';
import type { ChartDataset } from '../types';

const COLORS = {
  cpu:        '#16b374',
  memory:     '#3b82f6',
  network:    '#f59e0b',
  disk:       '#8b5cf6',
  requests:   '#06b6d4',
  errors:     '#ef4444',
  latency:    '#ec4899',
  connections:'#10b981',
};

export function useChartOptions() {
  const baseGrid = { top: 16, right: 16, bottom: 32, left: 52, containLabel: false };

  const baseAxis = {
    axisLine:  { lineStyle: { color: '#223348' } },
    axisTick:  { show: false },
    axisLabel: { color: '#64748b', fontFamily: 'JetBrains Mono', fontSize: 11 },
    splitLine: { lineStyle: { color: '#14202e', type: 'dashed' as const } },
  };

  function makeLineOptions(
    labels: string[],
    datasets: ChartDataset[],
    smooth = true,
  ) {
    return {
      backgroundColor: 'transparent',
      grid: baseGrid,
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0e1620',
        borderColor: '#2e4560',
        textStyle: { color: '#e2e8f0', fontFamily: 'JetBrains Mono', fontSize: 12 },
        axisPointer: { lineStyle: { color: '#2e4560' } },
      },
      xAxis: { ...baseAxis, type: 'category', data: labels, boundaryGap: false },
      yAxis: { ...baseAxis, type: 'value' },
      series: datasets
        .filter(d => d.visible)
        .map(d => ({
          name: d.name,
          type: 'line',
          data: d.data,
          smooth,
          lineStyle: { color: d.color, width: 2 },
          itemStyle: { color: d.color },
          showSymbol: false,
          emphasis: { lineStyle: { width: 3 } },
        })),
      legend: {
        textStyle: { color: '#94a3b8', fontFamily: 'JetBrains Mono', fontSize: 11 },
        inactiveColor: '#334155',
      },
    };
  }

  function makeAreaOptions(labels: string[], datasets: ChartDataset[]) {
    const line = makeLineOptions(labels, datasets);
    return {
      ...line,
      series: (line.series as ReturnType<typeof makeLineOptions>['series']).map((s, i) => ({
        ...s,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0,   color: datasets[i]?.color + '55' ?? '#16b37455' },
              { offset: 1,   color: datasets[i]?.color + '05' ?? '#16b37405' },
            ],
          },
        },
      })),
    };
  }

  function makeBarOptions(labels: string[], datasets: ChartDataset[]) {
    return {
      backgroundColor: 'transparent',
      grid: baseGrid,
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0e1620',
        borderColor: '#2e4560',
        textStyle: { color: '#e2e8f0', fontFamily: 'JetBrains Mono', fontSize: 12 },
      },
      xAxis: { ...baseAxis, type: 'category', data: labels },
      yAxis: { ...baseAxis, type: 'value' },
      series: datasets
        .filter(d => d.visible)
        .map(d => ({
          name: d.name,
          type: 'bar',
          data: d.data,
          itemStyle: {
            color: d.color,
            borderRadius: [3, 3, 0, 0],
          },
          barMaxWidth: 32,
        })),
      legend: {
        textStyle: { color: '#94a3b8', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
    };
  }

  function makeGaugeOptions(value: number, name: string, color: string) {
    return {
      backgroundColor: 'transparent',
      series: [{
        type: 'gauge',
        startAngle: 200,
        endAngle: -20,
        min: 0, max: 100,
        radius: '85%',
        pointer: { show: false },
        progress: {
          show: true,
          width: 10,
          itemStyle: { color },
        },
        axisLine: { lineStyle: { width: 10, color: [[1, '#1a2b3c']] } },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: {
          valueAnimation: true,
          formatter: `{value}%`,
          color: '#e2e8f0',
          fontFamily: 'JetBrains Mono',
          fontSize: 18,
          fontWeight: 600,
          offsetCenter: [0, '0%'],
        },
        data: [{ value, name }],
      }],
    };
  }

  return { makeLineOptions, makeAreaOptions, makeBarOptions, makeGaugeOptions, COLORS };
}