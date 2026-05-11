<template>
  <v-chart
    class="chart-container"
    :option="option"
    :update-options="{ notMerge: false, replaceMerge: ['series'] }"
    autoresize
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useChartOptions } from '../../composables/useChartOptions';
import type { ChartDataset } from '../../types';

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent, LegendComponent]);

const props = defineProps<{
  labels: string[];
  datasets: ChartDataset[];
}>();

const { makeLineOptions } = useChartOptions();
const option = computed(() => makeLineOptions(props.labels, props.datasets));
</script>