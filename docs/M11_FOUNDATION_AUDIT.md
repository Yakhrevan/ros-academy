# M11: Foundation Audit & Regression Baseline

**Date:** 2027-01-01  
**Baseline Commit (`main`):** `68f00f6` (`feat(m10): ship offline learning and encrypted progress portability (#39)`)  
**Release Version:** `1dfd27971b21fa1b56ce`  
**Live Deployment:** `https://yakhrevan.github.io/ros-academy/`

---

## 1. Repository, Branches, Tags & Open PRs

- **Default branch:** `main` (at `68f00f6`).
- **Tag:** `v2026.12.01` (`a2eb181`).
- **Merged milestones on `main`:** M0–M6 (`#11`–`#35`) and M10 (`#39`).
- **Open, unmerged PRs targeting `main`:**
  - `#36` (`feature/m7-robotics-projects`): M7 — Full Robotics Engineering Projects Workshop
  - `#37` (`feature/m8-professional-curriculum`): M8 — Full Professional Robotics Curriculum
  - `#38` (`feature/m9-learning-intelligence`): M9 — Full Learning Intelligence and Practice Coach
  - *Note:* `#36`, `#37`, and `#38` were branched prior to M10 (`#39`) and currently show deletions of M10 files when diffed against `main`; they require rebasing/reconciliation before or during M12/M14 integration.
- **Open issues:** `#16` (ROS Academy M3 — autonomous verification tracker).
- **CI/CD (`.github/workflows/deploy.yml`):** Runs `npm ci`, `npm audit --json`, `npm audit --omit=dev --audit-level=high`, `npm run test`, `npm run test:e2e` (dev), `npm run build`, `npm run test:e2e` (`PLAYWRIGHT_PRODUCTION=1`), GitHub Pages deploy on `main`, and `scripts/smoke-release.mjs`.

---

## 2. Architecture & Dependency Stack

- **Frontend:** React `18.3.1`, TypeScript `5.7.2`, Vite `6.0.5` (`6.4.6` resolved), `lucide-react` `0.468.0`.
- **Testing:** Vitest `4.1.12` + `@testing-library/react` `16.3.3` + `jsdom` `26.1.0`; Playwright `1.65.1`.
- **Backend / Native Runtime:** None yet (100% static client-side SPA with `localStorage` persistence and Service Worker offline cache).
- **Routing:** Hash-based (`#/dashboard`, `#/paths`, `#/study`, `#/mastery`, `#/labs`, `#/workspace`, `#/ros`, `#/games`, `#/projects`, `#/release`).

---

## 3. Evidence-Based Feature Inventory (M0–M10 on `main`)

| Area | Implemented on `main` | Scope / Limitation |
| --- | --- | --- |
| **Curriculum (`src/data/curriculum.ts`)** | 22 lessons across 8 paths, 15+ interactive Linux command practices | Static TypeScript arrays; browser-only |
| **Challenges (`src/data/challenges.ts`)** | 6 challenges (choice + command text match) | Text-checked only; never executed |
| **Projects (`src/data/projects.ts`)** | 4 project roadmaps with inspection commands & manual checkboxes | Self-attested checkboxes; no runtime verification |
| **Study & Mastery (`StudyDashboard`, `MasteryDashboard`)** | Journals (`3,000` chars), bookmarks, 3 checkpoints/lesson, 400-attempt history | Browser-local (`localStorage`), no cloud sync |
| **M4 Practical Labs (`src/components/labs/PracticalLabs.tsx`)** | 9 browser-simulated ROS 2 labs (pub/sub, QoS, service, action, param, TF2, URDF, nav, graph) | Deterministic browser simulation; not `rclcpp`/`rclpy` |
| **M5 Simulation Studio (`src/components/labs/M5Workspace.tsx`)** | 12 kinematics/sensor/planning labs + AMR `.glb` model (`public/models/`) | 2D mathematical models; no Gazebo/MuJoCo/Isaac physics |
| **M6 Virtual Workspace (`src/features/virtualRos/`)** | Virtual ROS graph, topic inspector, service/action/param panel, terminal | Conceptual browser model; not a real ROS 2 Humble/Jazzy runtime |
| **M10 Release & Portability (`src/features/release/`)** | PWA offline cache (`offline-worker.js`), AES-256-GCM + PBKDF2 (600k) encrypted backup/restore, 165 KiB gzip startup budget | Local-only backup; no user accounts or server sync |

---

## 4. Regression Baseline (Executed 2027-01-01)

| Check | Command | Result |
| --- | --- | --- |
| **Production Audit** | `npm audit --omit=dev --audit-level=high` | **0 vulnerabilities** |
| **Full Audit** | `npm audit --json` | **3 high-severity dev-only advisories** (`jsdom` / `parse5` / `ws`) |
| **Unit/Component (Node 26 default)** | `npm test` | **FAILED: 5 files / 17 tests** (`window.localStorage` undefined under Node 26 `--experimental-webstorage` + `jsdom` 26) |
| **Unit/Component (with flag)** | `NODE_OPTIONS="--no-experimental-webstorage" npm test` | **PASSED: 37/37 files, 175/175 tests** |
| **Production Build** | `npm run build` | **PASSED** (`144,456 / 168,960` gzip startup bytes; 20 precached files; version `1dfd27971b21fa1b56ce`) |
| **E2E (Dev)** | `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome npm run test:e2e` | **48 passed, 1 skipped** (offline prod test skipped on dev) |
| **E2E (Production)** | `PLAYWRIGHT_PRODUCTION=1 PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome npm run test:e2e` | **49 passed (49/49)** |
| **Live Smoke Check** | `node scripts/smoke-release.mjs https://yakhrevan.github.io/ros-academy/ 1dfd27971b21fa1b56ce` | **PASSED** |

---

## 5. Identified Gaps, Technical Debt, Accessibility & Security Findings

### Architecture & Code Quality
1. **Monolithic `src/App.tsx` (1,611 lines):** Mixes route views, dashboard, Linux terminal, ROS 2 message-flow visualizer, lesson renderer, and `localStorage` state management.
2. **Placeholder directories:** `src/content/linux/`, `src/features/ros-visualizer/`, `src/games/`, and `src/services/` contain only `README.md` files.
3. **Node 26 test incompatibility:** `npm test` fails out of the box on Node 26 without `--no-experimental-webstorage` due to `jsdom` 26 `localStorage` collision.
4. **Unmerged M7–M9 PRs:** PRs `#36`, `#37`, `#38` remain open and out of sync with `main` (M10).

### Accessibility & UX (Verified on Live Site at `1280x800` & `375x812`)
1. **Unlabeled mobile buttons:** On `#/dashboard` at `375px`, the `Linux Lab` and `ROS 2 message flow` action buttons hide their text without `aria-label`, exposing empty accessible names.
2. **Sticky header overlap on navigation:** Hash route changes leave scroll offset ~15–70px down or focus `<main>` behind the sticky header (`70px` desktop / `60px` mobile), clipping the top eyebrow/`h1` on `#/study`, `#/mastery`, and `#/labs`.
3. **Nested `banner` landmarks:** `<header>` elements inside `<main>` in `M5Workspace` and `VirtualWorkspace` expose duplicate `banner` landmarks in the accessibility tree.
4. **Mobile search placeholder truncation:** `"Search concepts, lessons…"` truncates to `"Search con"` at `375px`.

### Security
- No `dangerouslySetInnerHTML`, `eval()`, or `innerHTML` sinks found in `src/`.
- Backup encryption uses Web Crypto AES-256-GCM + PBKDF2-HMAC-SHA-256 (600,000 iterations).
- Dev-only `jsdom`/`parse5`/`ws` advisories should be resolved when upgrading test tooling.

---

## 6. Next Steps (M12)

1. Reconcile or integrate open M7–M9 capabilities cleanly onto `main`.
2. Decompose `src/App.tsx` into modular domain views/providers (`Learn`, `Code`, `Sim`, `Design`, `Hardware`, `Control`, `AI`, `Diagnostics`, `Industry`, `Fleet`, `Research`, `Projects`, `Assessment`).
3. Fix the Node 26 Vitest `localStorage` configuration and the 4 live accessibility/UX defects.
