<script setup lang="ts">
import type { ActivityEntry } from '~/composables/useCadenceStore';

const props = defineProps<{
  activities: ActivityEntry[];
}>();

const now = new Date();
const year = now.getFullYear();
const month = now.getMonth();

// Nombre de jours dans le mois + décalage pour commencer le lundi
const daysGrid = computed(() => {
  const firstDay = new Date(year, month, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  const totalDays = new Date(year, month + 1, 0).getDate();

  const activityByDay = new Map<number, 'guided' | 'diary' | 'both'>();
  props.activities.forEach((act) => {
    const d = new Date(act.date);
    if (d.getMonth() === month && d.getFullYear() === year) {
      const day = d.getDate();
      const existing = activityByDay.get(day);
      if (!existing) activityByDay.set(day, act.source);
      else if (existing !== act.source) activityByDay.set(day, 'both');
    }
  });

  const cells: Array<{ day: number | null; source?: 'guided' | 'diary' | 'both'; isToday?: boolean }> = [];
  for (let i = 0; i < offset; i++) cells.push({ day: null });
  for (let d = 1; d <= totalDays; d++) {
    cells.push({
      day: d,
      source: activityByDay.get(d),
      isToday: d === now.getDate(),
    });
  }
  return cells;
});
</script>

<template>
  <UiAppCard role="group" aria-label="Calendrier de tes activités" class="!rounded-[1.75rem] !border-0 !bg-[#463847] !p-5">
    <div class="grid grid-cols-7 gap-x-1 gap-y-3 text-center text-sm text-[var(--text-muted)]">
      <span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span>
      <div
        v-for="(cell, idx) in daysGrid"
        :key="idx"
        class="flex aspect-square items-center justify-center"
      >
        <span
          v-if="cell.day"
          class="flex h-9 w-10 max-w-full items-center justify-center rounded-full text-sm"
          :class="[
            cell.source === 'guided' ? 'bg-[var(--accent-primary)] text-[#3a2937]' : '',
            cell.source === 'diary' ? 'bg-[var(--accent-soft)] text-[#3a2937]' : '',
            cell.source === 'both' ? 'bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-soft)] text-[#3a2937]' : '',
            !cell.source && cell.isToday ? 'border border-white/30 text-[var(--text-primary)]' : '',
            !cell.source && !cell.isToday ? 'text-[var(--text-muted)]' : '',
          ]"
        >
          {{ cell.day }}
        </span>
      </div>
    </div>
    <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-muted)]">
      <span class="inline-flex items-center gap-1.5">
        <span class="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" /> Séance Cadence
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="h-1.5 w-1.5 rounded-full bg-[var(--accent-soft)]" /> Activité extérieure
      </span>
    </div>
  </UiAppCard>
</template>