<script setup lang="ts">
import { Plus, Footprints } from '@lucide/vue';
import type { EnergyMode, BackState, BackFeeling } from '~/composables/useCadenceStore';

const router = useRouter();
const { monthlyStats, smartSuggestion, buildSession, addActivity } = useCadenceStore();

// État du check-in du soir
const selectedEnergy = ref<EnergyMode>('equilibre');
const selectedBack = ref<BackState>('raide');

const energyOptions = [
  { value: 'survie', label: 'Survie', sublabel: '3-5 min' },
  { value: 'equilibre', label: 'Équilibre', sublabel: '15 min' },
  { value: 'elan', label: 'Élan', sublabel: '25 min' },
];

const backOptions = [
  { value: 'sensible', label: 'Sensible', sublabel: 'Douceur max' },
  { value: 'raide', label: 'Raide', sublabel: 'Mobilité' },
  { value: 'ok', label: 'OK', sublabel: 'Renfo doux' },
];

// Lancer la séance depuis le check-in ou la suggestion intelligente
const handleStartSession = (mode = selectedEnergy.value, back = selectedBack.value) => {
  buildSession(mode, back);
  router.push('/session');
};

// Modale "+ Noter une sortie" (Diary libre)
const isDiaryModalOpen = ref(false);
const isSavingDiary = ref(false);

const diaryForm = reactive({
  activityType: 'marche' as 'marche' | 'course' | 'etirements' | 'autre',
  durationMinutes: 30,
  backFeelingAfter: 'soulage' as BackFeeling,
  note: '',
});

const activityTypeOptions = [
  { value: 'marche', label: 'Marche' },
  { value: 'course', label: 'Course' },
  { value: 'etirements', label: 'Étirements' },
  { value: 'autre', label: 'Autre' },
];

const feelingOptions = [
  { value: 'soulage', label: 'Soulagé', sublabel: 'Top' },
  { value: 'ras', label: 'RAS', sublabel: 'Neutre' },
  { value: 'raide', label: 'Un peu tiré', sublabel: 'Doucement' },
];

const handleSaveDiary = async () => {
  isSavingDiary.value = true;
  try {
    await addActivity({
      source: 'diary',
      activityType: diaryForm.activityType,
      durationMinutes: diaryForm.durationMinutes,
      backFeelingAfter: diaryForm.backFeelingAfter,
      note: diaryForm.note.trim() || undefined,
    });
    isDiaryModalOpen.value = false;
    diaryForm.note = '';
  } finally {
    isSavingDiary.value = false;
  }
};
</script>

<template>
  <div class="flex min-h-[calc(100dvh-11.5rem)] flex-col">
    <header class="space-y-2">
      <h1 class="text-[2.4rem] font-normal leading-tight tracking-tight text-[var(--text-primary)]">Bonsoir Manon</h1>
      <p class="text-sm leading-relaxed text-[var(--accent-soft)]">
        Ton dos s'est senti soulagé {{ monthlyStats.relievedCount }} fois ce mois-ci
      </p>
    </header>

    <section class="mt-12 space-y-2">
      <p class="text-sm text-[var(--text-muted)]">Ce soir</p>
      <h2 class="text-[1.65rem] font-normal leading-snug text-[var(--text-primary)]">{{ smartSuggestion.title }}</h2>
      <p class="text-sm leading-relaxed text-[var(--text-muted)]">{{ smartSuggestion.subtitle }}</p>
    </section>

    <section class="mt-10 space-y-5">
      <div class="space-y-3">
        <label class="block text-sm text-[var(--text-muted)]">Mon énergie</label>
        <div class="flex gap-6">
          <button
            v-for="option in energyOptions"
            :key="option.value"
            type="button"
            class="border-b-2 pb-2 text-sm transition-colors"
            :class="selectedEnergy === option.value ? 'border-[var(--accent-primary)] font-medium text-[var(--accent-primary)]' : 'border-transparent text-[var(--text-muted)]'"
            @click="selectedEnergy = option.value as EnergyMode"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
      <div class="space-y-3">
        <label class="block text-sm text-[var(--text-muted)]">Mon dos ce soir</label>
        <div class="flex gap-6">
          <button
            v-for="option in backOptions"
            :key="option.value"
            type="button"
            class="border-b-2 pb-2 text-sm transition-colors"
            :class="selectedBack === option.value ? 'border-[var(--accent-primary)] font-medium text-[var(--accent-primary)]' : 'border-transparent text-[var(--text-muted)]'"
            @click="selectedBack = option.value as BackState"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
    </section>

    <div class="mt-auto space-y-3 pt-10">
      <UiAppButton variant="primary" block class="!rounded-full !py-4 !text-base !font-normal" @click="handleStartSession()">
        <span>Lancer ma séance adaptée</span>
      </UiAppButton>

      <UiAppButton variant="ghost" block class="!text-[var(--text-muted)] !text-sm" @click="isDiaryModalOpen = true">
        <Plus class="w-4 h-4" />
        <span>Noter une sortie</span>
      </UiAppButton>
    </div>

    <!-- Modale d'ajout au Diary -->
    <UiAppModal :open="isDiaryModalOpen" title="Noter une activité libre" @close="isDiaryModalOpen = false">
      <form class="space-y-4" @submit.prevent="handleSaveDiary">
        <div class="space-y-1.5">
          <label class="text-xs text-slate-300 flex items-center gap-1.5">
            <Footprints class="w-3.5 h-3.5 text-[var(--accent-soft)]" />
            Type d'activité
          </label>
          <UiPillSelector v-model="diaryForm.activityType" :options="activityTypeOptions" />
        </div>

        <div class="space-y-1.5">
          <div class="flex justify-between text-xs">
            <span class="text-slate-300">Durée approximative</span>
            <span class="font-semibold text-[var(--accent-primary)]">{{ diaryForm.durationMinutes }} min</span>
          </div>
          <input
            v-model.number="diaryForm.durationMinutes"
            type="range"
            min="10"
            max="90"
            step="5"
            class="w-full accent-[var(--accent-primary)]"
          />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs text-slate-300">Comment ton dos a réagi ?</label>
          <UiPillSelector v-model="diaryForm.backFeelingAfter" :options="feelingOptions" />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs text-slate-300">Un petit mot / souvenir (optionnel)</label>
          <input
            v-model="diaryForm.note"
            type="text"
            placeholder="Ex : Marche au soleil avec ma playlist R&B..."
            class="w-full rounded-xl bg-[var(--bg-night)] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        <UiAppButton type="submit" variant="primary" block :disabled="isSavingDiary">
          {{ isSavingDiary ? 'Enregistrement...' : 'Ajouter à mon Diary' }}
        </UiAppButton>
      </form>
    </UiAppModal>
  </div>
</template>