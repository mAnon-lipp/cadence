# Cadence ⏱️

> A mobile-first Progressive Web App (PWA) designed to pace, structure, and track mobility, flexibility, and back-care routines with rhythmic guidance and AI-powered exercise extraction.

![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82?style=flat-square&logo=nuxt.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Gemini_3.5_Flash_Lite-8E75B2?style=flat-square&logo=google-gemini&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

---

## ✨ Key Features

- **Rhythmic Session Pacer:** Guided workout execution with customizable BPM, beat phases (`up`, `hold`, `down`), and cycle counters tailored for slow, controlled mobility and decompression work.
- **Smart Exercise Library:** Categorized movements (`decompression`, `mobilite`, `souplesse`, `renfo`, `inspi`) with back-safety indicators (`safe` / `moderate`) and expandable 3-step posture breakdowns.
- **AI Social Media Importer:** Paste a **TikTok** or **Instagram** link to automatically fetch the video/images, analyze embedded text and movements via **Gemini AI**, and extract structured exercises into your library.
- **One-Click AI Enrichment:** Automatically generates concise movement cues and 3-step anatomical instructions (setup, breathing/tempo, lower-back safety) for unenriched exercises.
- **Activity & Back-Feeling Tracking:** Log completed sessions, average BPM, duration, and post-session lower-back feedback.
- **Zero-Database Serverless Storage:** Uses **Google Sheets + Google Apps Script** as a lightweight, real-time, two-way synced backend—allowing instant manual edits in a spreadsheet and seamless sync on mobile.
- **Installable PWA:** Built with `@vite-pwa/nuxt` for an app-like experience on mobile devices.

---

## 🛠️ Tech Stack

- **Frontend:** Nuxt 4, Vue 3, TypeScript, Tailwind CSS
- **PWA:** `@vite-pwa/nuxt`
- **Backend / API:** Nuxt Server Routes (Nitro) deployed on Vercel
- **AI Processing:** Google GenAI SDK (`gemini-3.5-flash-lite`)
- **Media Extraction:** TikWM API, Instagram Embed parser, Apify fallback
- **Data Layer:** Google Sheets & Google Apps Script Web App (`doGet` / `doPost` JSON webhook)

---

## 📂 Project Structure

```text
cadence/
├── app/
│   ├── components/         # Reusable UI components
│   ├── composables/        # Global state & API actions (useCadenceStore)
│   ├── data/               # Default mobility & flexibility seed exercises
│   ├── pages/              # App views (Home, Session, Library, History)
│   └── types/              # TypeScript interfaces
├── server/
│   ├── api/
│   │   ├── activities.get.ts
│   │   ├── activities.post.ts
│   │   ├── exercises.get.ts
│   │   ├── exercises.post.ts
│   │   ├── exercises/
│   │   │   ├── enrich.post.ts            # Batch AI posture generation
│   │   │   └── sync-flexibility.post.ts  # Seed flexibility routines
│   │   └── inspi/
│   │       └── parse.post.ts             # TikTok / Instagram AI video extractor
│   └── utils/
│       └── sheets.ts                     # Google Apps Script HTTP client
└── nuxt.config.ts
