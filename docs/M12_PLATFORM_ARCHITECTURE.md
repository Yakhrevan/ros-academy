# M12: Platform Architecture & Engineering Workstation UI/UX

**Branch:** `feature/m12-platform-architecture`  
**Schema Version:** `2.0.0`

---

## 1. Implementation Scope
- **Versioned 13-Pillar Registry (`src/platform/contracts.ts`, `src/platform/registry.ts`):**
  - Registers all 13 Academy pillars (`learn`, `code`, `sim`, `design`, `control`, `hardware`, `diagnostics`, `industry`, `fleet`, `ai`, `research`, `projects`, `assessment`) with explicit `ExecutionTier` (`browser-sim`, `native-ros2`, `gpu-sim`, `physical-hardware`), `status` (`active`, `preview`, `roadmap`), and `routeHash`.
  - Adds `#/pillar/<id>` route support in `src/navigation/routes.ts` and `src/components/platform/PillarOverview.tsx`.
- **App Modularization:**
  - Extracted `src/components/ros/RosVisualizerView.tsx` from `src/App.tsx`.
  - Added `13 Engineering Platform Pillars` grid on the main workstation dashboard.
- **Engineering Workstation UI/UX & Accessibility Fixes (`src/styles/workstation.css`):**
  - Replaced generic dark-neon AI styling with a high-contrast engineering workstation palette (`#0b0f14` / `#121821` / `#263244` borders, cobalt/teal/amber telemetry accents).
  - Fixed M11's 4 live defects:
    1. Added `aria-label` to mobile dashboard action buttons (`Open Linux path`, `Open ROS 2 lab`).
    2. Fixed sticky header overlap on route changes (`window.scrollTo({ top: 0 })` + `focus({ preventScroll: true })` + `scroll-margin-top: 84px`).
    3. Replaced nested `<header>` tags inside `<main>` in `M5Workspace.tsx` and `VirtualWorkspace.tsx` with `<div>` to eliminate duplicate `banner` landmarks.
    4. Shortened search placeholder (`Search lessons…`) so it does not truncate at `375px`.
- **Node 26 Test Compatibility (`src/test/setup.ts`, `vitest.config.ts`):**
  - Added a `Storage.prototype`-compatible `localStorage` fallback when Node 26 `--experimental-webstorage` leaves `window.localStorage` undefined in `jsdom`, plus a `window.scrollTo` stub.

---

## 2. Automated Verification
- `npm test`: **38/38 test files, 178/178 tests passed** on Node `v26.13.1`.
- `npm run build`: **Passed** (`148,137 / 168,960` gzip startup bytes; 19 offline files).
- `PLAYWRIGHT_PRODUCTION=1 PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome npm run test:e2e`: **49/49 passed**.

---

## 3. Known Limitations & Next Milestone (M13)
- `src/App.tsx` still houses the lesson viewer and dashboard sections; remaining sub-views will continue moving into domain modules as M13–M15 land.
- Open PRs `#36`–`#38` (M7–M9) remain unmerged on GitHub and will be integrated with full university-grade curriculum expansion in M13 (Mathematics Engine) and M14 (Curriculum Engine).
