<script setup lang="ts">
const navItems = [
  { label: "Aujourd'hui", to: '/' },
  { label: 'Séance', to: '/session' },
  { label: 'Diary', to: '/diary' },
  { label: 'Biblio', to: '/library' },
];
</script>

<template>
  <nav
    class="fixed bottom-[calc(12px+env(safe-area-inset-bottom))] left-4 right-4 z-40 mx-auto max-w-md rounded-full bg-[#59495a]/90 p-1.5 backdrop-blur-xl"
    aria-label="Navigation principale"
  >
    <div class="grid grid-cols-4 items-center">
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="flex min-h-[3.5rem] flex-col items-center justify-center gap-1 rounded-full px-1 text-center text-[11px] font-medium text-[var(--text-muted)] transition-colors"
        active-class="bg-[#806976]/70 text-[var(--accent-primary)]"
      >
        <span class="flex h-3 items-center justify-center gap-0.5" aria-hidden="true">
          <span class="h-2 w-2 rounded-full bg-current opacity-60" />
          <span v-if="item.to === '/'" class="h-2 w-2 rounded-full bg-current opacity-60" />
        </span>
        <span>{{ item.label }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>