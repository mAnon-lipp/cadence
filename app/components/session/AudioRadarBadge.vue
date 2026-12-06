<script setup lang="ts">
import { Mic, MicOff, ExternalLink } from '@lucide/vue';

defineProps<{
  isListening: boolean;
  isLocked: boolean;
  bpm: number;
  micError: string | null;
}>();

defineEmits<{
  toggleMic: [];
}>();
</script>

<template>
  <div class="flex items-center justify-between gap-2">
    <button
      type="button"
      @click="$emit('toggleMic')"
      class="flex items-center gap-2 text-left"
    >
      <span
        class="flex h-7 w-7 items-center justify-center rounded-full transition-colors"
        :class="isListening ? 'bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]' : 'bg-white/5 text-slate-400'"
      >
        <Mic v-if="isListening" class="w-4 h-4 animate-pulse" />
        <MicOff v-else class="w-4 h-4" />
      </span>
      <div>
        <p class="text-sm font-normal text-[var(--text-primary)]">
          <template v-if="micError">{{ micError }}</template>
          <template v-else-if="isListening">
            {{ isLocked ? `${bpm} BPM verrouillé` : 'Écoute du rythme...' }}
          </template>
          <template v-else>Activer le micro</template>
        </p>
        <p class="text-xs text-[var(--accent-soft)]">
          {{ isListening ? 'Écoute active' : 'Écoute en pause' }}
        </p>
      </div>
    </button>

    <a
      href="https://music.youtube.com"
      target="_blank"
      rel="noopener noreferrer"
      class="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
    >
      <span>Ouvrir YouTube Music</span>
      <ExternalLink class="ml-1 inline h-3 w-3 opacity-75" />
    </a>
  </div>
</template>