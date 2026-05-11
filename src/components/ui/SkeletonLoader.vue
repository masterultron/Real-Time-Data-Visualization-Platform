<template>
  <div :class="['animate-pulse rounded bg-surface-700/60', props.class]" />
</template>

<script setup lang="ts">
const props = defineProps<{ class?: string }>();
</script>