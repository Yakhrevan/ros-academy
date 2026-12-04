# ROS Academy — Reviewer evidence guide

This guide helps a reviewer verify the **public interactive learning application** without mistaking simulated exercises for a running robot. The implementation baseline is ROS 2 Humble / Ubuntu 22.04; the website itself runs in a browser.

## Five-minute review

| Check | Where to look | Expected evidence | Scope limit |
| --- | --- | --- | --- |
| Curriculum | [Live app](https://yakhrevan.github.io/ros-academy/) | Published lessons, roadmaps, topic search and navigation | Content coverage is incomplete and expands by milestone |
| Study workflow | `#/study` in the app | Notes, bookmarks and checkpoints saved in this browser | Local data, not a synced user account |
| Mastery | `#/mastery` in the app | Explicit quiz results, review queue and attempts | Repeated practice is not skills certification |
| Scored progress | `src/utils/assessment.ts`, `src/hooks/useAssessmentHistory.ts` | Input validation, bounded storage and analytics | Browser-local evidence, not a ROS run |
| Regression tests | `npm test`, `npm run test:e2e` | Unit/component tests plus Chromium journeys | No physical sensors, motors or Gazebo verification |
| Build | `npm run build` | TypeScript compilation and production bundle | Build success is not a security certification |

The browser routes use hash navigation. On the live app, open the home page first and select the **Study** or **Mastery** destination from its navigation; the route fragments above are provided to identify the destination.

## Reproduce locally

```bash
npm ci
npm audit
npm audit --omit=dev
npm test
npx playwright install --with-deps chromium
npm run test:e2e
npm run build
```

The CI workflow in `.github/workflows/deploy.yml` runs these checks on pull requests and builds/deploys Pages only on a push to `main` or manual execution. Review-only PRs do not publish a new site.

## Evidence provenance

- [M0 audit](M0_AUDIT.md): baseline correctness, modularization and tests.
- [M1 audit](M1_AUDIT.md): navigation, search and learning UX.
- [M2 audit](M2_AUDIT.md): study, prerequisites, journals and bookmarks.
- [M3 audit](M3_AUDIT.md): mastery submissions, trust boundaries and validation rules.
- [M4 audit](M4_AUDIT.md): nine session-only practical browser labs and AMR checklist.
- [Current CI](https://github.com/Yakhrevan/ros-academy/actions/workflows/deploy.yml): inspect the latest run rather than relying on a static passed-tests claim.

## Accuracy and privacy notes

The application stores study notes and scoring history only in the local browser under versioned keys. It is not a cloud identity system or a safety-critical training tool. No private employer code, private robot telemetry, production credentials or private repository contents belong in screenshots or published examples.
