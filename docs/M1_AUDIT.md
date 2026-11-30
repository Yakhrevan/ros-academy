# Milestone 1 — Learning UX V2

Review branch: `feature/ros-academy-m1-learning-ux`, stacked on the unmerged M0 branch `feature/ros-academy-m0-stabilization`. **Review only:** no merge, publication or deployment is authorized.

## Learning UX audit and changes

| Area | Before M1 | M1 change |
| --- | --- | --- |
| Navigation | In-memory page selection without shareable URLs | Validated hash routes for paths, lessons, challenges and projects; Back/Forward and reload work |
| Course discovery | Four featured lessons, or at most twelve literal-title matches | All 22 existing lessons searchable via title, description, level, explanations, objectives and industrial context; course, difficulty and incomplete filters |
| Course aliases | Curriculum sidebar uses phase names, course cards use roadmap names | Stable canonical links for `Programming` and `Industrial Robotics` aliases |
| Progress continuation | Most recently viewed lesson may already be marked complete | Continue recent unfinished lesson; otherwise first unfinished; completed-all prompts browsing instead of restarting |
| Mobile navigation | Toggleable overlay without backdrop or keyboard dismissal | Dismiss via scrim, Escape or navigation; expanded state for assistive tools |
| Keyboard accessibility | Navigation and search did not expose shortcuts or skip-to-main | `/` focuses search; Escape clears it; skip button focuses main; current section marked |
| Motion | Animated widgets regardless of reduced-motion preference | Reduce animations/transitions when user requests reduced motion |
| Regression checks | M0 data/component and six browser smoke tests | Router, lesson-search, filter and browser history/direct URL/mobile/resume test coverage |

## URL contract

- Dashboard: `#/dashboard` (also the default for empty or invalid hashes)
- Learning path catalog: `#/paths`; course: `#/paths/linux-fundamentals`
- Lesson: `#/lesson/ros-nodes`
- Visualizer: `#/ros`
- Challenge: `#/games/match-concept`
- Project roadmap: `#/projects/warehouse-amr`

Unknown or malformed identifiers return to the dashboard without arbitrary filesystem access or code execution. No backend is introduced. All existing curriculum lessons, Linux lab interactions, simulator logic, quiz completion, XP safeguards and project manual checklists remain preserved.

## Verification

Run from repo root:

```bash
npm ci
npm test
npm run build
npx playwright test --list
npm run test:e2e
```

Local Playwright browser execution may be unavailable if Chromium cannot be installed; test discovery is not an E2E pass. The GitHub Actions PR workflow installs Chromium and runs the browser suite. The workflow recognizes PRs to `main` and the unmerged M0 branch, and only pushes to `main` can publish GitHub Pages.

## Deferred beyond M1

- Full cross-device progress sync, user accounts or backend
- Full WCAG audit with assistive-technology testing and visual regression baseline
- Additional lesson content and authoring tools (M1 preserves all existing material)
- Live ROS runtime or hardware-execution infrastructure (visualizations remain simulations)
