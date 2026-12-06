<script setup lang="ts">
import type { MovementPhase } from '~/composables/useBpmEngine';

const props = defineProps<{
  phase: MovementPhase;
  phaseLabel: string;
  phaseProgress: number;
  beatInPhase: number;
  totalBeatsInPhase: number;
  bassEnergy: number;
}>();

// Calcule l'échelle de l'anneau (0.72 au repos -> 1.08 en extension)
const ringScale = computed(() => {
  if (props.phase === 'up') {
    return 0.72 + props.phaseProgress * 0.36;
  }
  if (props.phase === 'hold') {
    return 1.08;
  }
  return 1.08 - props.phaseProgress * 0.36;
});

const haloScale = computed(() => 1 + props.bassEnergy * 0.35);
</script>

<template>
  <div class="relative flex h-60 w-60 max-w-[72vw] max-h-[72vw] items-center justify-center mx-auto my-4 select-none">
    <div
      class="absolute inset-4 rounded-full bg-[var(--accent-primary)]/15 blur-2xl transition-transform duration-75"
      :style="{ transform: `scale(${haloScale})` }"
    />
    <div
      class="relative flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#f7d1b3] to-[#e9b5a7] text-[#3a2937] shadow-xl transition-transform duration-75"
      :style="{ transform: `scale(${ringScale})` }"
    >
      <span class="text-xl font-normal">
        {{ phaseLabel }}
      </span>
      <span class="mt-1 text-[4.5rem] font-light leading-none tabular-nums">
        {{ beatInPhase }}
      </span>
    </div>
  </div>
</template>