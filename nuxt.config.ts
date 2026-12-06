export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },
  ssr: false,

  modules: [
    '@nuxtjs/tailwindcss',
    '@vite-pwa/nuxt',
  ],

  nitro: {
    vercel: {
      functions: {
        maxDuration: 60,
      },
    },
  },
  runtimeConfig: {
    geminiApiKey: process.env.GEMINI_API_KEY,
    apifyApiToken: process.env.APIFY_API_TOKEN,
    googleSheetUrl: process.env.GOOGLE_SHEET_URL,
    googleSheetToken: process.env.GOOGLE_SHEET_TOKEN,
  },


  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Cadence',
      meta: [
        { name: 'theme-color', content: '#302532' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no' },
      ],
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Cadence',
      short_name: 'Cadence',
      description: 'Remise en forme douce et adaptée au dos, synchronisée au rythme de ta musique.',
      theme_color: '#302532',
      background_color: '#302532',
      display: 'standalone',
      orientation: 'portrait',
      start_url: '/',
      icons: [
        {
          src: '/logos-dos-192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/logos-dos-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable',
        },
      ],
      share_target: {
        action: '/',
        method: 'GET',
        params: {
          title: 'title',
          text: 'text',
          url: 'url',
        },
      },
    },
    workbox: {
      navigateFallback: undefined,
      globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
    },
    devOptions: {
      enabled: false,
    },
  },
});
