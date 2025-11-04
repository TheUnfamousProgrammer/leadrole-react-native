# 🎬 LeadRole React Native

LeadRole React Native is the mobile client for the **LeadRole** AI filmmaking platform - built with **Expo** for seamless cross‑platform performance, a cinematic UI, and guided storytelling workflows.

---

## 🧭 Overview

This app empowers users to create, track, and manage AI‑generated film productions right from their phones.  
It communicates directly with the LeadRole backend to manage persona setup, scene creation, voiceover generation, and real‑time production monitoring.

> 🔗 Backend: [LeadRole System (Node.js)](https://github.com/TheUnfamousProgrammer/leadrole-system)

---

## ⚙️ Core Stack

| Layer            | Technologies                                                    |
| ---------------- | --------------------------------------------------------------- |
| Framework        | **React Native (Expo SDK 51+)**                                 |
| State Management | **React Query + Zustand**                                       |
| Routing          | **Expo Router**                                                 |
| Persistence      | **Expo SecureStore**                                            |
| Type System      | **TypeScript**                                                  |
| HTTP             | **Fetch / Axios**                                               |
| UI Styling       | **Custom Neon Design System** (tailwind‑inspired inline styles) |

---

## 🏗️ Project Structure

```
leadrolern/
 ├── app/
 │   ├── (tabs)/                # Main user dashboard
 │   │   ├── _layout.tsx
 │   │   ├── discover.tsx
 │   │   └── index.tsx
 │   ├── (wizard)/              # Guided cinematic creation flow
 │   │   ├── _layout.tsx
 │   │   ├── scene.tsx          # Scene setup
 │   │   ├── narration.tsx      # Voiceover & narration setup
 │   │   ├── review.tsx         # Review before production
 │   │   └── creating.tsx       # Final step: production kickoff
 │   ├── auth/                  # Authentication screens
 │   │   ├── email.tsx
 │   │   └── onboarding.tsx
 │   ├── job/[jobId].tsx        # Production monitor (real‑time job tracking)
 │   ├── persona/               # Persona creation wizard
 │   │   ├── _layout.tsx
 │   │   ├── consent.tsx
 │   │   ├── facekit.tsx
 │   │   └── index.tsx
 │   ├── _layout.tsx            # Root layout (auth & session gate)
 │   └── index.tsx              # Landing / redirect handler
 │
 ├── components/                # Shared UI components
 │   ├── JobCard.tsx
 │   ├── WizardHeader.tsx
 │   ├── Chip.tsx, StyledText.tsx, Themed.tsx, etc.
 │
 ├── lib/                       # Core logic & API helpers
 │   ├── api.ts, auth.ts, storage.ts
 │   ├── jobs.ts, personas.ts, createJob.ts
 │   ├── upload.ts, wizard.ts
 │
 ├── store/                     # Zustand stores (auth, persona)
 │   ├── auth.ts
 │   └── persona.ts
 │
 ├── assets/                    # Fonts & images
 ├── constants/                 # Color palette & shared constants
 ├── .env.example         # Environment variables
 ├── package.json, app.json     # App metadata
 ├── LICENSE
 └── README.md
```

---

## 🔐 Authentication & Persistence

- Email‑based authentication connected to `/api/auth/*`
- Secure session handling via `expo‑secure‑store`
- Persona data fetched & updated through `/api/persona/*`

---

## 🎞️ Guided Cinematic Creation Wizard

A four‑step flow for creating personalized AI video scenes:

1. **Scene Setup** - Choose scene type, duration, tone
2. **Narration** - Add or auto‑generate a voiceover
3. **Review** - Final preview before rendering
4. **Creating** - Starts production and redirects to the monitor

Each step saves progress and communicates with backend endpoints for seamless continuity.

---

## 🧩 Production Monitor

Real‑time job tracking screen with stages like:

- 🎥 Base generation (Luma)
- 🎭 Face casting
- 🎙️ Voiceover synthesis
- 🔊 Lip‑sync alignment
- ✨ Watermark & export

Displays progress dynamically with neon visuals and blur transitions.

---

## 🚀 Getting Started (Local Setup)

### 1. Clone and Install

```bash
git clone https://github.com/leadrole-ai/leadrolern.git
cd leadrolern
npm install
```

### 2. Environment Setup

Copy `.env.example` → `.env` and fill your values:

```bash
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
EXPO_PUBLIC_API_BASE_URL=
```

### 3. Run Locally

```bash
npx expo run:ios
# or
npx expo run:android
```

---

## 🤝 Linked Repositories

| Repo                                                                          | Description                                                           |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [LeadRole System](https://github.com/TheUnfamousProgrammer/leadrole-system)   | Node.js + Firestore backend for persona, job, and media orchestration |
| [LeadRole Flutter](https://github.com/TheUnfamousProgrammer/leadrole-flutter) | Alternate mobile client built in Flutter                              |
| **LeadRole RN** (this)                                                        | Expo‑based cross‑platform mobile client                               |

---

## 🧑‍💻 Contributor

**Mouhib Amin** - [@TheUnfamousProgrammer](https://github.com/TheUnfamousProgrammer)

---

## 🪄 License

**MIT License © 2025 LeadRole**
