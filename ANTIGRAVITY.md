# Antigravity Developer & Agent Guide — Gig Scout

This document provides complete instructions for **Google Antigravity**, autonomous coding agents, and developers to understand the system architecture, safely implement modifications, add features, and verify builds without introducing regressions.

---

## 1. System Philosophy & Architecture

Gig Scout is a dual-tier full-stack application:
- **Server Tier (`server.ts`)**: An Express server running on Node.js. It mounts Vite in middleware mode during development (`NODE_ENV !== 'production'`) and serves the static production build from `/dist` in production. It hosts all REST endpoints under `/api/*`, integrates with `@google/genai` (using `gemini-3.8-flash`), and synchronizes persistent state to `data/store.json`.
- **Client Tier (`src/`)**: A React 19 Single-Page Application styled with Tailwind CSS v4. Lucide icons, Motion, and canvas-confetti are used for interactivity.

### Key Global Rules for Antigravity Agents:
1. **Never break TypeScript compilation**: Always run `npm run lint` (`tsc --noEmit`) and `npm run build` after making modifications.
2. **Persistence Guarantee**: When adding or updating businesses, websites, invoices, or settings in `server.ts`, always call `saveStore()` so changes persist to `data/store.json`.
3. **Graceful Fallbacks**: All Gemini API calls in `server.ts` are guarded by `if (ai)`. When `GEMINI_API_KEY` is not present, the server must continue operating using deterministic, high-quality fallback logic so the app works offline or without API credits.
4. **Tailwind v4 Styling**: Tailwind CSS is imported via `@import "tailwindcss";` in `src/index.css`. Use utility classes with the luxury agency palette:
   - Backgrounds: `#12100E`, `#181512`, `#1F1915`
   - Borders: `#2B241D`, `#3D3228`
   - Text: `#F4EBD9` (primary light), `#C4B5A5` (secondary), `#8C7F73` (muted)
   - Accents: `#E07A5F` (terracotta orange), `#68D391` (success green), `#63B3ED` (info blue)

---

## 2. Common Antigravity Modification Workflows

### A. Adding a New Industry Website Template
To add a new industry starter template (e.g., Law Firm, Real Estate, Dental Clinic):
1. **Define Seed Data** in `src/data/websiteLibrarySeed.ts`:
   - Add a new `LibraryWebsite` object to `initialLibraryWebsites`.
   - Specify `industry`, `type: 'STARTER_TEMPLATE'`, `designSystem`, `sections`, `pages`, and `qualityProfile`.
2. **Add Industry Handling to Live Renderer** in `src/components/LiveWebsiteRenderer.tsx`:
   - Inspect `website.industry` or `business.category`.
   - Define industry-specific menu/catalog items, testimonials, and gallery images.
   - Support multi-page navigation (`pages: ['Home', 'Services', 'Pricing', 'Reviews', 'Contact']`).
   - Implement functional interactive elements (booking forms, WhatsApp direct quote CTA, review submission).

### B. Adding a New REST API Endpoint
All server routes are in `server.ts`. Follow this pattern:
```typescript
app.post('/api/feature/action', async (req, res) => {
  try {
    const { payload } = req.body;
    // Perform state changes on store
    // ...
    saveStore(); // Persist changes to data/store.json
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Feature action error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});
```

### C. Modifying the Website Preview Environment
The preview environment is contained in:
- `src/components/WebsitePreviewWorkspace.tsx`:
  - Handles top toolbar (Viewport switcher: Desktop 100%, Laptop 1024px, Tablet 768px, Mobile 375px).
  - Handles responsiveness testing audit modal with real checks across 320px–1440px viewports.
  - Handles URL bar and external tab opener.
- `src/components/LiveWebsiteRenderer.tsx`:
  - Renders the actual living website experience.
  - Features real scroll-driven sticky header, mobile drawer menu, multi-page routing, contact forms, cart drawers, and WhatsApp integration.

### D. Adding a New Navigation Tab / View to App
1. Update `NavTab` type in `src/types.ts` if needed.
2. Add navigation item in `src/components/Sidebar.tsx`.
3. In `src/App.tsx`, mount the new view component conditionally based on `activeTab`.

---

## 3. Verification & Testing Instructions

Whenever Antigravity completes a task or modifies code, execute the following commands in the terminal:

```bash
# 1. Verify TypeScript types and syntax
npm run lint

# 2. Verify production bundle build
npm run build
```

Both commands must finish with exit code `0`. If any type errors appear, inspect the line number reported by TypeScript and adjust types in `src/types.ts` or component props.

---

## 4. Key Types Reference (`src/types.ts`)

| Type Name | Purpose |
| :--- | :--- |
| `Business` | Lead entity tracked across Discovery -> Deployed -> Pitched -> Converted |
| `LibraryWebsite` | High-fidelity website entry in the Website Knowledge Library |
| `ReusableComponent` | Modular UI section (Hero, Pricing, WhatsApp CTA, Reviews, Gallery) |
| `DesignSystem` | Color palettes, typography pairs, and layout rules |
| `KnowledgeItem` | Architectural guidelines, conversion heuristics, and UX patterns |
| `AutomationRun` | Autonomous worker tracking multi-step pipeline actions |
| `Invoice` | Commercial client billing record |
| `PlatformSettings` | Autonomy mode ('Controlled' vs 'Full-Auto'), follow-up times, voice |

---

## 5. Contact & Identity
The platform is named **Gig Scout**. All user-facing logos, signatures, and prompts reference **Gig Scout** and **Gig Scout Digital Web Studio**.
