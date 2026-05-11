 <template>
  <span :class="['inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono font-medium', classes]">
    <span :class="['w-1.5 h-1.5 rounded-full', dotClass]" />
    <slot />
  </span>
</template>

<script setup lang="ts">
import type { Severity } from '../../types';

const props = defineProps<{ severity: Severity }>();

const MAP: Record<Severity, { classes: string; dotClass: string }> = {
  critical: { classes: 'bg-red-950/60 text-red-400 border border-red-800/40',    dotClass: 'bg-red-400 live-indicator' },
  warning:  { classes: 'bg-amber-950/60 text-amber-400 border border-amber-800/40', dotClass: 'bg-amber-400' },
  success:  { classes: 'bg-green-950/60 text-green-400 border border-green-800/40', dotClass: 'bg-green-400' },
  info:     { classes: 'bg-blue-950/60 text-blue-400 border border-blue-800/40',   dotClass: 'bg-blue-400' },
};

const { classes, dotClass } = MAP[props.severity];
</script>