<template>
  <v-chart
    class="chart-container"
    :option="option"
    :update-options="{ notMerge: false }"
    autoresize
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { GaugeChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { useChartOptions } from '../../composables/useChartOptions';

use([CanvasRenderer, GaugeChart]);

const props = defineProps<{
  value: number;
  name: string;
  color: string;
}>();

const { makeGaugeOptions } = useChartOptions();
const option = computed(() => makeGaugeOptions(props.value, props.name, props.color));
</script>