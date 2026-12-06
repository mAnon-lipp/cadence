<script setup lang="ts">
import type { ActivityEntry } from '~/composables/useCadenceStore';

const props = defineProps<{
  entry: ActivityEntry;
}>();

const formattedDate = computed(() =>
  new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(props.entry.date)
  )
);

const titleLabel = computed(() => {
  if (props.entry.source === 'guided') {
    const modeNames = { survie: 'Séance Douce', equilibre: 'Séance Équilibre', elan: 'Séance Élan' };
    return (props.entry.mode && modeNames[props.entry.mode]) || 'Séance Cadence';
  }
  const typeNames = { marche: 'Marche', course: 'Course', etirements: 'Étirements', autre: 'Activité libre' };
  return (props.entry.activityType && typeNames[props.entry.activityType]) || 'Activité libre';
});

const feelingBadge = computed(() => {
  if (props.entry.backFeelingAfter === 'soulage') {
    return { label: 'Soulagé', cls: 'text-[var(--accent-soft)]' };
  }
  if (props.entry.backFeelingAfter === 'raide') {
    return { label: 'Un peu raide', cls: 'text-[var(--accent-primary)]' };
  }
  return { label: 'RAS', cls: 'text-[var(--accent-soft)]' };
});

const sourceLabel = computed(() => props.entry.source === 'guided' ? 'Cadence' : titleLabel.value);
</script>

<template>
  <article class="border-t border-white/10 py-4">
    <div class="flex items-center justify-between gap-3">
      <div class="min-w-0">
        <p class="text-sm capitalize text-[var(--text-muted)]">
          {{ formattedDate }} · {{ sourceLabel }} · {{ entry.durationMinutes }} min
        </p>
        <h3 class="mt-1 truncate text-base font-normal text-[var(--text-primary)]">
          {{ entry.note || titleLabel }}
        </h3>
      </div>
      <span class="shrink-0 text-sm" :class="feelingBadge.cls">{{ feelingBadge.label }}</span>
    </div>
  </article>
</template>