# M4 combined integration — review only

## Source baseline

- Main: `a2eb181b471b74450833d922461af17b6a419a16`.
- PR #18 security: `9fa55ea2fc0295bf7c8db8305960146e21ae5ed4`.
- PR #19 labs: `88163a68b08d1de8ab39ca0a2da49a141dd10e49`.
- PR #17: reviewed `c3cd813e23da6d9ec341210e6ebeb70446d930d4`; included README and reviewer guide. Its production audit is already covered by #18, so no duplicate audit step.
- Integration branch: `feature/ros-academy-m4-integration`. Original branches and PRs preserved.

## Defect and implementation

PR #19 run 47159290246 passed 91 unit tests and 28 browser tests but failed the all-nine-labs regression waiting for the exact Publisher topic label. Lab labels wrapped selects, including option text in label matching. Separate explicit `htmlFor`/`id` associations give every control a precise label without weakening the exact-name or learner-data assertions.

The existing architecture remains: deterministic simulator functions, React lab workspace state, validated hash routes, no lab writes to persistent storage. Configuration reset resets the inputs/result/run counter; earned session lab passes remain until workspace exit or reload.

## Verification ledger

- [x] Actual main, branch inventory, PRs #17–#19 and historical M3 issue #16 inspected.
- [x] Security and practical labs combined without merge conflicts.
- [x] Locked install completed locally.
- [x] 91 unit tests passed locally.
- [x] Full and production npm audits: zero vulnerabilities locally.
- [x] TypeScript and production build passed locally.
- [ ] Combined CI browser and production-preview acceptance; inspect the integration PR run before release.
- [ ] Screenshot visual review at 320, 375, 768, 1024 and 1440px.
- [ ] Explicit release approval. No merge/deployment authorized.

Browser coverage retains all existing M0–M3 journeys and all-nine-labs data-isolation assertions; adds desktop widths, catalog screenshots, keyboard control operation, reset behavior, back/forward and error/asset checks. CI runs the suite on both Vite development and built production preview, retaining screenshots/failure traces for 14 days. Local Chromium launch was blocked by a missing system binary; browser download returned HTTP 403. Local browser acceptance is not claimed.

## Release notes and limitations

Nine browser-based ROS 2 exercises, five-part AMR integration checklist, shareable routes, explicit run/reset and session progress. Vitest upgraded to 4.1.12 with npm-generated lockfile and full dependency auditing. No new application dependency or paid service. These are simplified educational models, not ROS/DDS/Gazebo/Nav2/SLAM or physical robotics execution. No persistent practical grading or XP. Keyboard/label checks are not a comprehensive assistive-technology certification. Vite reports a >500 kB JavaScript chunk warning (about 523 kB uncompressed); build succeeds, performance splitting is future work.

## Migration and release procedure

No storage schema migration, data deletion or user action is required. Existing journal, bookmarks, course progress, assessment history and XP keys remain unchanged. After combined CI and screenshot review, request explicit release approval before merging: main automatically deploys Pages. Do not merge the original PRs again after integration without reviewing their remaining diffs.

## Rollback

If an approved release regresses, prepare a reviewed revert of the integration merge on a new branch (for a merge commit, `git revert -m 1 <integration-merge-sha>`). Validate with locked install, both audits, unit tests, build and browser suites. Obtain deployment approval before merging the revert. Do not reset main, force-push, clear localStorage or delete branches. No migration reversal is needed.
