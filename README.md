# Gig Scout — Autonomous Web Agency Operating System & Template Library

Gig Scout is a full-stack autonomous digital web agency operating system. It discovers high-value local businesses with missing or outdated websites, conducts sentiment and review analysis, synthesizes bespoke multi-page responsive web applications, provides a live browser preview environment with automated responsiveness audits, drafts personalized outreach pitches with direct WhatsApp routing, and manages client invoices.

---

## 🚀 Quickstart: Running Locally

Follow these quick steps to export and run Gig Scout on your local machine (Windows, macOS, or Linux).

### 1. Prerequisites
Ensure you have **Node.js (v18.0.0 or higher)** and **npm** installed:
```bash
node -v   # Should be v18+ or v20+
npm -v
```

### 2. Install Dependencies
In the root directory of the project, run:
```bash
npm install
```

### 3. Setup Environment Variables
Copy `.env.example` to create your local `.env` file:
```bash
cp .env.example .env
```
Open `.env` in your text editor:
```env
# Optional: Provide your Gemini API key for live AI generation.
# If left empty, Gig Scout uses built-in high-fidelity intelligent fallback logic.
# Free API key: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=""

PORT=3000
APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### 4. Start the Application
Run the unified full-stack dev server:
```bash
npm run dev
```

Then open your browser at:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🛠 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express full-stack backend with Vite middleware in hot-reloading mode on port 3000. |
| `npm run build` | Compiles the TypeScript code and produces an optimized production bundle in `/dist`. |
| `npm start` | Runs the production server using `tsx server.ts`. |
| `npm run lint` | Runs `tsc --noEmit` to validate all TypeScript types across the codebase. |
| `npm run preview` | Previews the production build locally via Vite. |

---

## 📁 Project Architecture & Directory Structure

```
├── server.ts                       # Express backend server with Gemini AI proxy & REST APIs
├── index.html                      # HTML entry point with Plus Jakarta Sans & Playfair Display fonts
├── vite.config.ts                  # Vite build and plugin configuration
├── package.json                    # Scripts and dependencies (React 19, Tailwind v4, Express, @google/genai)
├── tsconfig.json                   # Strict TypeScript compiler configuration
├── .env.example                    # Template for environment configuration
│
├── data/
│   └── store.json                  # Automatic disk persistence for pipeline, websites, and settings
│
└── src/
    ├── main.tsx                    # React client entry point
    ├── App.tsx                     # Main application container, navigation, modals, and toasts
    ├── index.css                   # Global Tailwind v4 styles and animation rules
    ├── types.ts                    # Strongly typed domain models (Business, LibraryWebsite, Run, Invoice)
    │
    ├── components/
    │   ├── Sidebar.tsx             # Collapsible primary navigation
    │   ├── Header.tsx              # Quick status bar, breadcrumbs, search, and action triggers
    │   ├── WebsiteLibraryView.tsx  # Website Knowledge Library & Template Ecosystem
    │   ├── WebsitePreviewWorkspace.tsx # Multi-device browser preview with testing audit & controls
    │   ├── LiveWebsiteRenderer.tsx # Multi-page interactive website rendering engine
    │   ├── WebsiteStudioView.tsx   # Visual website editor & AI revision prompt panel
    │   ├── ConversationsView.tsx   # Natural language AI command center
    │   ├── FindLeadsView.tsx       # Google Places lead discovery simulation & territory search
    │   ├── PipelineView.tsx        # Visual CRM pipeline with stage filters and lead drawers
    │   ├── BusinessDrawer.tsx      # Slide-out lead profile with review sentiment and actions
    │   ├── RunsView.tsx            # Autonomous pipeline execution workers
    │   ├── InboxView.tsx           # Outbound pitch approval queue & client reply threads
    │   ├── PitchModal.tsx          # Pitch preview and email dispatch modal
    │   ├── InvoiceModal.tsx        # Printable and downloadable commercial client invoice
    │   └── SettingsView.tsx        # Agency profile, autonomy mode, and follow-up schedules
    │
    └── data/
        ├── seedData.ts             # Initial businesses, runs, follow-ups, and agency settings
        └── websiteLibrarySeed.ts   # Starter website templates, components, design systems, and knowledge base
```

---

## 🤖 Using with Google Antigravity & AI Coding Agents

For instructions on making architectural modifications or requesting changes via **Google Antigravity**, read **[`ANTIGRAVITY.md`](./ANTIGRAVITY.md)**.
