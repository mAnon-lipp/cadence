<script setup lang="ts">
import {
  Plus,
  ExternalLink,
  Sparkles,
  Check,
  Loader2,
  Wand2,
} from '@lucide/vue';
import type { ExerciseCategory, BackSafety } from '~/data/exercises';

const {
  exercises,
  addCustomExercise,
  addBatchExercises,
  enrichAllExercises,
  syncFlexibilityExercises,
} = useCadenceStore();

onMounted(() => {
  syncFlexibilityExercises();
});

const activeFilter = ref<'all' | ExerciseCategory>('all');
const expandedId = ref<string | null>(null);
const isEnriching = ref(false);

const filterOptions: Array<{ value: 'all' | ExerciseCategory; label: string }> = [
  { value: 'all', label: 'Tous' },
  { value: 'decompression', label: 'Décompression' },
  { value: 'mobilite', label: 'Mobilité' },
  { value: 'renfo', label: 'Renfo doux' },
  { value: 'souplesse', label: 'Souplesse' },
  { value: 'inspi', label: 'Mes inspis' },
];

const filteredExercises = computed(() => {
  if (activeFilter.value === 'all') return exercises.value;
  return exercises.value.filter((ex) => ex.category === activeFilter.value);
});

const hasUnenrichedExercises = computed(() =>
  exercises.value.some((ex) => !ex.steps || ex.steps.length === 0)
);

const stepTitles = ['Installation', 'Mouvement & souffle', 'Sécurité dos'];

const toggleExpand = (id: string) => {
  expandedId.value = expandedId.value === id ? null : id;
};
const enrichError = ref<string | null>(null);

const handleEnrichAll = async () => {
  isEnriching.value = true;
  enrichError.value = null;
  try {
    const res = await enrichAllExercises();
    if (res.updated === 0) {
      enrichError.value = 'Aucun exercice mis à jour (vérifie la console ou les logs Vercel).';
    }
  } catch (err: any) {
    enrichError.value = err?.data?.statusMessage || err?.message || 'Erreur lors de la génération.';
  } finally {
    isEnriching.value = false;
  }
};

// Modale Import Vidéo / Manuel
const isModalOpen = ref(false);
const importMode = ref<'video' | 'manual'>('video');

// État Import Vidéo IA
const videoUrl = ref('');
const isAnalyzing = ref(false);
const analyzeError = ref<string | null>(null);
const detectedExercises = ref<Array<any & { selected: boolean }>>([]);
const isSavingBatch = ref(false);

const handleAnalyzeVideo = async () => {
  if (!videoUrl.value.trim()) return;
  isAnalyzing.value = true;
  analyzeError.value = null;
  detectedExercises.value = [];

  try {
    const res = await $fetch<{ exercises: any[] }>('/api/inspi/parse', {
      method: 'POST',
      body: { url: videoUrl.value.trim() },
    });

    if (!res.exercises?.length) {
      analyzeError.value = "Aucun exercice n'a pu être identifié dans cette vidéo.";
      return;
    }

    detectedExercises.value = res.exercises.map((ex) => ({
      ...ex,
      selected: true,
    }));
  } catch (err: any) {
    analyzeError.value = err?.data?.statusMessage || "Erreur lors de l'analyse de la vidéo.";
  } finally {
    isAnalyzing.value = false;
  }
};

const handleSaveDetected = async () => {
  const toSave = detectedExercises.value.filter((ex) => ex.selected);
  if (!toSave.length) return;

  isSavingBatch.value = true;
  try {
    await addBatchExercises(toSave);
    resetAndCloseModal();
    activeFilter.value = 'all';
  } finally {
    isSavingBatch.value = false;
  }
};

// État Ajout Manuel
const isSavingManual = ref(false);
const manualForm = reactive({
  name: '',
  sourceUrl: '',
  backSafety: 'safe' as BackSafety,
  cue: '',
});

const safetyOptions = [
  { value: 'safe', label: '100 % Dos Safe', sublabel: 'Zéro contrainte' },
  { value: 'moderate', label: 'Modéré', sublabel: 'Gainage actif' },
];

const handleAddManual = async () => {
  if (!manualForm.name.trim()) return;
  isSavingManual.value = true;
  try {
    await addCustomExercise({
      name: manualForm.name.trim(),
      category: 'inspi',
      backSafety: manualForm.backSafety,
      cue: manualForm.cue.trim() || 'Garde la colonne alignée et respire calmement sur le tempo.',
      sourceUrl: manualForm.sourceUrl.trim() || undefined,
    });
    resetAndCloseModal();
    activeFilter.value = 'inspi';
  } finally {
    isSavingManual.value = false;
  }
};

const resetAndCloseModal = () => {
  isModalOpen.value = false;
  videoUrl.value = '';
  detectedExercises.value = [];
  analyzeError.value = null;
  manualForm.name = '';
  manualForm.sourceUrl = '';
  manualForm.cue = '';
};
</script>

<template>
  <div class="space-y-7 pb-20">
    <header>
      <h1 class="text-[2.4rem] font-normal leading-tight tracking-tight text-[var(--text-primary)]">Bibliothèque</h1>
    </header>

    <!-- Filtres horizontaux -->
    <div class="-mx-1 flex gap-6 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <button
        v-for="f in filterOptions"
        :key="f.value"
        @click="activeFilter = f.value"
        class="shrink-0 border-b-2 px-0.5 pb-3 text-sm font-medium whitespace-nowrap transition-colors"
        :class="
          activeFilter === f.value
            ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
            : 'border-transparent text-[var(--text-muted)]'
        "
      >
        {{ f.label }}
      </button>
    </div>

    <!-- Liste des exercices -->
    <div>
      <article
        v-for="ex in filteredExercises"
        :key="ex.id"
        class="border-t border-white/10 py-5 transition-colors"
      >
        <div
          class="flex items-center justify-between gap-3 cursor-pointer"
          @click="toggleExpand(ex.id)"
        >
          <h2 class="text-base font-normal text-[var(--text-primary)]">{{ ex.name }}</h2>
          <span
            class="shrink-0 text-xs"
            :class="ex.backSafety === 'safe' ? 'text-[var(--accent-soft)]' : 'text-[var(--accent-primary)]'"
          >
            {{ ex.backSafety === 'safe' ? '100 % safe' : 'Dos modéré' }}
          </span>
        </div>

        <p class="mt-1 text-sm text-[var(--text-muted)]">
          {{ ex.idealBpmRange[0] }}–{{ ex.idealBpmRange[1] }} BPM
        </p>

        <!-- Fiche posture détaillée (Accordéon) -->
        <div
          v-if="expandedId === ex.id"
          class="mt-3 space-y-2.5 border-t border-white/10 pt-3"
        >
          <p class="text-sm leading-relaxed text-[var(--text-muted)]">{{ ex.cue }}</p>
          <div
            v-for="(step, idx) in ex.steps"
            :key="idx"
            class="flex items-start gap-2.5 text-xs"
          >
            <span
              class="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] font-bold text-[10px] shrink-0 mt-0.5"
            >
              {{ idx + 1 }}
            </span>
            <div class="space-y-0.5">
              <p class="text-[11px] font-semibold text-slate-200">
                {{ stepTitles[idx] || `Repère ${idx + 1}` }}
              </p>
              <p class="text-slate-300 leading-relaxed">{{ step }}</p>
            </div>
          </div>
        </div>

        <div v-if="ex.sourceUrl" class="mt-2 flex items-center justify-end text-xs text-[var(--text-muted)]">
          <a
            :href="ex.sourceUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
          >
            <span>Vidéo</span>
            <ExternalLink class="w-3 h-3" />
          </a>
        </div>
      </article>
    </div>

    <!-- Bandeau d'enrichissement IA si des exercices n'ont pas encore leurs 3 repères détaillés -->
    <UiAppCard
      v-if="hasUnenrichedExercises"
      highlight
      class="flex items-center justify-between gap-3 !rounded-2xl !p-3.5"
    >
      <div class="min-w-0 space-y-0.5">
        <p class="text-xs font-semibold text-white">Postures détaillées disponibles</p>
        <p class="text-[11px] text-slate-300">
          Génère les 3 repères précis (installation, souffle, dos) pour tes mouvements.
        </p>
        <p v-if="enrichError" class="text-xs text-rose-400">{{ enrichError }}</p>
      </div>
      <UiAppButton
        variant="secondary"
        class="!px-3 !py-2 text-xs shrink-0"
        :disabled="isEnriching"
        @click="handleEnrichAll"
      >
        <Loader2 v-if="isEnriching" class="w-3.5 h-3.5 animate-spin" />
        <Wand2 v-else class="w-3.5 h-3.5 text-[var(--accent-primary)]" />
        <span>{{ isEnriching ? 'En cours...' : 'Détailler' }}</span>
      </UiAppButton>
    </UiAppCard>

    <UiAppButton
      variant="primary"
      class="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] right-6 z-30 !rounded-full !px-6 !py-4 !text-base !font-normal shadow-lg"
      @click="isModalOpen = true"
    >
      <Plus class="w-4 h-4" />
      <span>Ajouter une inspi</span>
    </UiAppButton>

    <!-- Modale "+ Ajouter une inspi" -->
    <UiAppModal :open="isModalOpen" title="Importer une inspi" @close="resetAndCloseModal">
      <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-night)]">
        <button
          type="button"
          @click="importMode = 'video'"
          class="py-1.5 text-xs font-medium rounded-lg transition-colors"
          :class="importMode === 'video' ? 'bg-[var(--bg-slate)] text-white' : 'text-slate-400'"
        >
          Lien TikTok / Insta
        </button>
        <button
          type="button"
          @click="importMode = 'manual'"
          class="py-1.5 text-xs font-medium rounded-lg transition-colors"
          :class="importMode === 'manual' ? 'bg-[var(--bg-slate)] text-white' : 'text-slate-400'"
        >
          Saisie manuelle
        </button>
      </div>

      <!-- Mode 1 : Extraction Vidéo IA -->
      <div v-if="importMode === 'video'" class="space-y-4">
        <form class="space-y-3" @submit.prevent="handleAnalyzeVideo">
          <div class="space-y-1.5">
            <label class="text-xs text-slate-300">Colle le lien de la vidéo (TikTok ou Reel)</label>
            <input
              v-model="videoUrl"
              type="url"
              required
              placeholder="https://www.tiktok.com/@..."
              class="w-full rounded-xl bg-[var(--bg-night)] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <UiAppButton type="submit" variant="secondary" block :disabled="isAnalyzing">
            <Loader2 v-if="isAnalyzing" class="w-4 h-4 animate-spin" />
            <Sparkles v-else class="w-4 h-4 text-[var(--accent-primary)]" />
            <span>{{ isAnalyzing ? 'Analyse des postures en cours...' : 'Extraire les exercices' }}</span>
          </UiAppButton>
        </form>

        <p
          v-if="analyzeError"
          class="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3"
        >
          {{ analyzeError }}
        </p>

        <!-- Liste des exercices détectés dans la vidéo -->
        <div v-if="detectedExercises.length > 0" class="space-y-3 pt-1">
          <p class="text-xs font-medium text-[var(--accent-soft)]">
            {{ detectedExercises.length }} exercice(s) repéré(s) — sélectionne ceux à garder :
          </p>

          <div class="max-h-64 overflow-y-auto space-y-2 pr-1">
            <button
              v-for="(ex, idx) in detectedExercises"
              :key="idx"
              type="button"
              @click="ex.selected = !ex.selected"
              class="w-full text-left p-3 rounded-2xl border transition-colors flex items-start gap-3"
              :class="
                ex.selected
                  ? 'bg-[var(--bg-night)] border-[var(--accent-primary)]/60'
                  : 'bg-[var(--bg-night)]/40 border-white/5 opacity-60'
              "
            >
              <span
                class="mt-0.5 flex items-center justify-center w-5 h-5 rounded-md border shrink-0"
                :class="
                  ex.selected
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-slate-950'
                    : 'border-white/20'
                "
              >
                <Check v-if="ex.selected" class="w-3.5 h-3.5 stroke-[3]" />
              </span>
              <div class="space-y-1">
                <p class="text-xs font-semibold text-white">{{ ex.name }}</p>
                <p class="text-[11px] text-slate-300">{{ ex.cue }}</p>
                <ul v-if="ex.steps?.length" class="text-[10px] text-slate-400 space-y-0.5 pt-1">
                  <li v-for="(s, sIdx) in ex.steps" :key="sIdx">• {{ s }}</li>
                </ul>
              </div>
            </button>
          </div>

          <UiAppButton variant="primary" block :disabled="isSavingBatch" @click="handleSaveDetected">
            {{ isSavingBatch ? 'Enregistrement...' : 'Ajouter la sélection à ma bibliothèque' }}
          </UiAppButton>
        </div>
      </div>

      <!-- Mode 2 : Saisie Manuelle -->
      <form v-else class="space-y-4" @submit.prevent="handleAddManual">
        <div class="space-y-1.5">
          <label class="text-xs text-slate-300">Nom du mouvement</label>
          <input
            v-model="manualForm.name"
            type="text"
            required
            placeholder="Ex : Décompression lombaire au mur"
            class="w-full rounded-xl bg-[var(--bg-night)] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs text-slate-300">Niveau pour le dos</label>
          <UiPillSelector v-model="manualForm.backSafety" :options="safetyOptions" />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs text-slate-300">Consigne posture (optionnel)</label>
          <input
            v-model="manualForm.cue"
            type="text"
            placeholder="Ex : Plaquer le bas du dos, respirer lentement"
            class="w-full rounded-xl bg-[var(--bg-night)] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        <UiAppButton type="submit" variant="primary" block :disabled="isSavingManual">
          {{ isSavingManual ? 'Ajout en cours...' : 'Enregistrer dans ma bibliothèque' }}
        </UiAppButton>
      </form>
    </UiAppModal>
  </div>
</template>