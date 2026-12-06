<script setup lang="ts">
const { activities, monthlyStats } = useCadenceStore();
const monthTitle = new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(new Date());
</script>

<template>
  <div class="space-y-8">
    <header class="space-y-1">
      <p class="text-sm capitalize text-[var(--text-muted)]">{{ monthTitle }}</p>
      <div class="flex items-baseline gap-3">
        <span class="text-[4.5rem] font-light leading-none text-[var(--accent-primary)]">{{ monthlyStats.totalSessions }}</span>
        <h1 class="text-xl font-normal text-[var(--text-primary)]">moments pour toi</h1>
      </div>
    </header>

    <DiaryMonthlyGrid :activities="activities" />

    <section>
      <div v-if="activities.length === 0" class="py-8 text-sm text-[var(--text-muted)]">
        Aucun moment enregistré pour l'instant — commence par une routine de 3 min ou note une marche.
      </div>

      <div v-else>
        <DiaryActivityItem v-for="item in activities" :key="item.id" :entry="item" />
      </div>
    </section>
  </div>
</template>