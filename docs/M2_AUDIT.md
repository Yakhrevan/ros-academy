# Milestone 2 — Learning Experience V3

Review branch: `feature/ros-academy-m2-learning-experience`, stacked on the unmerged M1 branch `feature/ros-academy-m1-learning-ux`. M0 draft PR #11 and M1 draft PR #12 remain untouched. **Draft / review only; no merge or deployment.**

## Scope and architecture

| Area | M2 implementation | Correctness boundary |
| --- | --- | --- |
| Roadmaps | Per-path ordered list of all actually published lessons, links, completion and per-lesson self-check count | Empty paths display honest “in preparation” text; never create fake lessons |
| Prerequisites | Explicit editorial dependency graph with cross-path links and readiness states | Suggestions only; lessons remain accessible regardless of prerequisites |
| Checkpoints | Three manually ticked prompts: explain, practise, connect application | No XP, quiz pass, or automatic course completion granted |
| Notes | 3,000-character capped per-lesson text, saved on change | Browser-local only; no remote sync, backup or learning evidence verification |
| Bookmarks | Toggles on lesson pages and roadmap cards; personal dashboard collection | Identifiers validated against the known published curriculum on load |
| Study dashboard | `#/study`, counts of real completed lessons, self-checks, bookmarks, notes; next recommended study and paths | Keeps the pre-existing authoritative completion/XP metrics separate |
| Persistence | `src/hooks/useStudyJournal.ts`, `src/utils/studyProgress.ts`, separate `ros-academy:study-v1` storage key | Malformed/unrecognized data sanitized; storage failure communicated as session-only |
| Regression | Unit/component integration, direct-link, reload, mobile and browser E2E scenarios | All M0/M1 games, project checklists, Linux simulator and lesson content untouched |

## Recommended learning order

The graph in `src/data/prerequisites.ts` references only published lesson IDs and is validated for duplicates/cycles. For example:

- Linux filesystem → shell/processes → packages/environment and diagnostics.
- Python + Linux environment → ROS node communication → services, QoS and TF2.
- TF2 → Nav2; hardware interfaces + ROS nodes → embedded integration.

Readiness is a suggestion based on completed lesson IDs, **not** a hard gate or a safety qualification. The original lesson order is preserved in each course roadmap.

## Data contract

`ros-academy:study-v1` is an object keyed by known lesson IDs:

```json
{
  "ros-nodes": {
    "note": "Compare reliable and best-effort QoS",
    "bookmarked": true,
    "checkpoints": ["understand", "practice"]
  }
}
```

Notes are capped at 3,000 characters. Unknown IDs and checkpoint tokens are discarded on read; duplicate checkpoints are normalized. The existing `ros-academy:dashboard-progress`, lesson positions, project checklist, challenge completion and XP-award keys are not modified by this feature.

## Verification

- `npm ci`
- `npm test` — logic, normalized storage, progress separation, component interactions, integration tests.
- `npm run build` — TypeScript and Vite.
- `npx playwright test --list` — browser test discovery.
- `npm run test:e2e` — GitHub CI installs Chromium and tests direct routes, persistence, self-check/XP separation, project/challenge regressions, mobile layout and accessibility interactions.
- GitHub Actions on stacked M2 PR **must finish successfully** before review acceptance. PR event skips both Pages artifact upload and deploy.

M2 is not a cross-device learning platform: user accounts, cloud sync, downloadable backup, accessibility audit with screen-reader users, richer quiz mastery analytics, content expansion and live ROS execution are deferred.
