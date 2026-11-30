# Milestone 0 — Repository audit and stabilization

Baseline: `main` commit `2f11eec0a94a43ad7c41e6a3f4f75cf525da1fdb` (2026-10-19).

## Baseline audit

| Area | Finding | M0 disposition |
| --- | --- | --- |
| Existing lessons | 22 structured lessons, including 15 Linux lessons | Preserved, none removed or rewritten |
| Linux terminal | Browser-local virtual command execution with 20 preexisting tests | Retained and regression-tested |
| Challenges | Six differently named cards opened the first six lessons | Replaced with six independent interactive scenarios and grading |
| Project workshop | Four cards' roadmap actions displayed a toast only | Replaced with four detail views, runnable-local guidance and manual evidence checklist |
| Course progress | One progress bar incremented 30% per completion and compared unmatched path names | Centralized phase mapping, 0–100% percentage, actual published counts and first unfinished lesson |
| State persistence | Browser local storage for XP/lesson position | Preserved; normalized duplicate/unknown saved lesson IDs |
| Architecture | Large App.tsx combined layout, lessons and feature pages | Extracted project, challenge and course-path modules plus shared model utilities |
| Automated tests | 20 Linux simulator tests | Added data, progress and interactive component tests |
| Reproducible builds | No dependency lockfile; workflow used `npm install` | Added package-lock and `npm ci` in CI and instructions |
| Deploy behavior | GitHub Pages workflow configured on both main and PR | PR performs verification only; upload/deploy requires main |
| Licensing | Public repository with no declared license | **Owner decision pending:** choose code and course-content licenses; not silently assumed |

## Non-goals and preserved boundaries

- The terminal/ROS visuals are illustrative browser simulations. There is no backend, ROS runtime, DDS transport, remote command execution, or server sandbox in M0.
- All original lesson data, Linux practice components, ROS communication visualizer and homepage remain available.
- Project commands are instructions for users' own configured environments; the site never sends hardware commands.
- Manual step completion must not be presented as independently validated engineering evidence.
- No production deployment or merge is part of this review-only PR.

## Verification checklist

- [x] `npm ci` — clean locked install succeeded locally
- [x] `npm test` — 37 unit/component tests passed locally
- [x] `npm run build` — TypeScript and Vite production build passed locally
- [ ] Test navigation: dashboard, path progress, challenge, project detail, back navigation, Linux lesson
- [ ] Test persistence: challenge passed and manual project check remain after reload
- [ ] Test static responsive layouts at narrow phone, tablet and desktop widths
- [ ] Review-only PR with passing GitHub Actions build; **do not merge or deploy**

Local Playwright execution is blocked by this workspace's incomplete Chromium
installation and a 403 response from the browser download CDN. All six browser
smoke tests are committed and configured to run on GitHub Actions, where their
result must be checked before accepting the milestone. Playwright test discovery
(`npx playwright test --list`) succeeded locally; that is **not** an E2E pass.

## Deferred work

- Full UI component extraction from the monolithic dashboard and generic lesson display
- Route-based deep links and browser Back/Forward navigation
- Broader curriculum, instructor review, accounts and cross-device synchronization
- Real ROS 2 sandbox with network/CPU/memory limits and explicit access controls
- End-to-end browser testing and visual regression in CI
