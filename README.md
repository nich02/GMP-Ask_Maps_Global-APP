# GMP Ask Maps — Global Concierge App

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![Google Maps Platform](https://img.shields.io/badge/Google%20Maps%20Platform-Maps%20%7C%20Places%20%7C%20Weather-4285F4?logo=googlemaps&logoColor=white)
![Server](https://img.shields.io/badge/Backend-server.ts-000000)

> **A global, context-aware conversational maps concierge built on Google Maps Platform—combining an interactive map canvas, live weather and anchor-based context, place resolution, and structured recommendation cards inside a unified workspace.**

---

## The Problem

Finding the right place in an unfamiliar city or region usually forces users to bounce between multiple tools:
* **Static keyword search:** Standard map searches don't naturally account for live context like current weather or a chosen anchor location.
* **Fragmented place details:** Comparing recommendations alongside map pins, weather conditions, and full place details requires constant tab- and panel-switching.
* **Setup & key management friction:** Full-stack Google Maps Platform apps need a clean boundary between frontend map rendering and server-side API orchestration.

---

## The Solution

**GMP Ask Maps (Global App)** brings conversational discovery and live spatial context into a single full-stack TypeScript web application:
* **Conversational Concierge Panel (`ConciergePanel.tsx`):** Lets users ask location-aware questions and receive structured **Recommendation Cards** (`RecommendationCard.tsx`) synced directly to the map.
* **Anchor-Based & Live Context (`AnchorPicker.tsx`, `LiveContextBar.tsx`, `weather.ts`):** Ground searches around a chosen anchor location with live weather context.
* **Interactive Map & Place Resolution (`MapCanvas.tsx`, `placeResolver.ts`):** Resolves natural-language recommendations onto map markers and opens either a compact widget (`PlaceDetailsCompactWidget.tsx`) or full drawer (`PlaceDetailsDrawer.tsx`).
* **Server-Side Proxy (`server.ts`):** Keeps API orchestration and environment configuration cleanly separated from the Vite + React frontend.
This App enables users to globally use the Agentic powers in Google Maps platform to nevigate everywhere with ease. You can access the app https://askmaps-ai.ai.studio/
---

## Repository Structure

```text
GMP-Ask_Maps_Global-APP-main/
├── .env.example                       # Environment variable template
├── .gitignore
├── README.md
├── bun.lock                           # Bun lockfile
├── index.html                         # App entry HTML
├── metadata.json                      # App metadata
├── package.json                       # Scripts & dependencies
├── server.ts                          # Backend server & API proxy
├── tsconfig.json                      # TypeScript configuration
├── vite.config.ts                     # Vite build & dev config
└── src/
    ├── App.tsx                        # Root layout & state orchestration
    ├── index.css                      # Global styles
    ├── main.tsx                       # React entry point
    ├── components/
    │   ├── AnchorPicker.tsx           # Anchor location selector
    │   ├── BrandLogo.tsx              # App logo component
    │   ├── ConciergePanel.tsx         # Conversational concierge UI
    │   ├── FooterBar.tsx              # Footer bar
    │   ├── LiveContextBar.tsx         # Active location & weather context bar
    │   ├── MapCanvas.tsx              # Interactive Google Maps canvas
    │   ├── PlaceDetailsCompactWidget.tsx  # Compact place preview card
    │   ├── PlaceDetailsDrawer.tsx     # Detailed place drawer
    │   ├── RecommendationCard.tsx     # Structured recommendation card
    │   ├── SetupModal.tsx             # API/setup guidance modal
    │   └── TopNavbar.tsx              # Top navigation bar
    ├── lib/
    │   ├── conciergeClient.ts         # Client wrapper for server concierge API
    │   ├── placeResolver.ts           # Place lookup & resolution helpers
    │   └── weather.ts                 # Weather context helper
    └── types/
        ├── concierge.ts               # Shared concierge & recommendation types
        └── jsx.d.ts                   # JSX type declarations
```

---

### 1. Main Workspace — Map Canvas & Concierge Panel
![GMP Ask Maps Main Workspace](docs/screenshots/01-main-workspace.png)
*Interactive map canvas paired with the `TopNavbar`, `LiveContextBar`, and `ConciergePanel`.*

### 2. Anchor Picker & Live Weather Context
![Anchor Picker and Live Context](docs/screenshots/02-anchor-and-context.png)
*Selecting a global anchor location via `AnchorPicker` with live weather context updates.*

### 3. Recommendation Cards & Place Details Drawer
![Recommendation Cards and Place Details](docs/screenshots/03-recommendations-and-drawer.png)
*Structured `RecommendationCard` results linked to `PlaceDetailsCompactWidget` and `PlaceDetailsDrawer`.*

### 4. Setup Modal
![Setup Modal](docs/screenshots/04-setup-modal.png)
*Guided configuration dialog (`SetupModal`) when environment keys or API setup are required.*

---

## Getting Started

### Prerequisites
* **Bun** (lockfile included: `bun.lock`) or **Node.js 18+**
* A **Google Maps Platform** API key (and any AI/server key listed in `.env.example`)

### 1. Clone & Install
```bash
git clone [https://github.com/](https://github.com/)<your-username>/GMP-Ask_Maps_Global-APP.git
cd GMP-Ask_Maps_Global-APP
bun install   # or: npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

### 3. Run Locally
Check the exact script names in `package.json` (`dev`, `build`, `start`):
```bash
bun run dev   # or: npm run dev
```

For production builds:
```bash
bun run build
bun run start
```

---

## Author

**Nicholas Musau** — Google Developer Expert (Earth Engine) | Sustainable Finance & Climate Risk Portfolio Analyst  
[LinkedIn](https://linkedin.com/in/nicholas-musau)
````
