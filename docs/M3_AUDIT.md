# Milestone 3 — Mastery & Assessment V1

Branch: `feature/ros-academy-m3-mastery-assessment`, created from the latest
`main` after integration PR #14 was squash-merged (base
`967ebc11988f9f17bfdcc61bf9ccef7430e5c9fc`). Review-only draft PR;
**no merge or deploy** without an explicit new approval.

## Delivered scope

| Area | M3 behavior | Boundary |
| --- | --- | --- |
| Quiz submissions | Standard lesson quiz explicitly requires **Check answer**. Linux per-command checks retain existing submit and retry behavior. | No attempt is recorded just for selecting an option, reopening a lesson or checking an M2 journal box. |
| Games | Real challenge submissions record a result and optional choice index; retries recorded independently. | Never executes user commands or saves their raw entered command text. Existing challenge completion and one-time XP untouched. |
| Mastery evidence | Per-lesson counts, answer accuracy and latest check outcomes; states: unassessed, needs review, building evidence, on track. | These are learner-facing practice hints, **not skills certification**; same question can be repeated. |
| Revision | Missed checks first, partial evidence next, then unassessed unfinished lessons; deep links into existing content. | No automatic grade repair, XP change, or prerequisite gate. |
| Analytics | `#/mastery`, browser-local history (latest 12 visible), 22 published topic list, path/status filters, separate challenge accuracy; compact overview on main dashboard. | Does not invent lessons, infer historical attempts, or treat past XP/check completions as evidence. |
| Persistence | `src/utils/assessment.ts` pure validation/analytics + `src/hooks/useAssessmentHistory.ts` storage hook. | Separate schema/version (`ros-academy:assessment-v1`), bounded 400 latest attempts; rejects unfamiliar IDs, invalid options, invalid dates and duplicate IDs on read. Storage failure remains session-only and is disclosed. |

## Data contract

An example, with identifiers and timestamps for illustration:

```json
{
  "version": 1,
  "attempts": [
    { "id": "attempt-a", "kind": "lesson", "targetId": "ros-nodes", "checkId": "quiz", "choice": 1, "correct": true, "at": 1796000000000 },
    { "id": "attempt-b", "kind": "lesson", "targetId": "linux-files", "checkId": "pwd", "choice": 0, "correct": true, "at": 1796000001000 },
    { "id": "attempt-c", "kind": "challenge", "targetId": "fill-command", "checkId": "challenge", "choice": null, "correct": true, "at": 1796000002000 }
  ]
}
```

- Only explicitly submitted answers enter the ledger. Existing historical XP,
  manual self-checks and saved Linux check completion do **not** backfill an
  invented attempt log. Previously completed lessons can still say unassessed.
- For standard lessons, the latest wrong answer means **needs review**; one
  correct answer means **building evidence**; at least two consecutive correct
  submissions mean **on track**.
- Linux mastery uses individual visible command-step checks: if any step's latest
  submission is incorrect, **needs review**; some correct steps mean **building**;
  all steps with correct latest submissions mean **on track**. This is separate
  from Linux's existing manual/automated progress and completion rules.
- Challenge submissions are in history/analytics but do not alter topic mastery
  counts or incorrectly credit related lesson IDs.
- A graded answer on a learning screen may award XP **once** via the pre-existing
  `ros-academy:xp-awards` guard. Incorrect answers never award XP. Study notes,
  personal checkpoints and project checklists never award XP.
- The history holds at most 400 valid submissions, is browser/device-local and
  has no cloud backup. Clearing site data removes it. This is not tamper-proof:
  learner-controlled local storage cannot be used as verified credential data.

## Modular ownership

- `src/data/linuxChecks.ts` shares command quiz definitions between grading UI
  and history validation to keep the expected answer consistent.
- `src/utils/assessment.ts` validates, bounds and summarizes the data without
  touching React or global progress state.
- `src/hooks/useAssessmentHistory.ts` reads/writes storage and provides one
  submission callback to existing learning and game components.
- `src/components/learning/MasteryDashboard.tsx` presents indicators, revision
  recommendations, filters, history and learner disclosures.
- `src/styles/m3.css` contains responsive M3 styles. M0/M1/M2 styles remain.

## Verification and review checklist

1. `npm ci`, `npm test`, `npm run build`.
2. `npm run test:e2e` with Chromium installed: regular quiz retry + one-time XP,
   assessment persistence after reload, Linux check result, game submission
   separation, shareable route and 320/375/768px layouts.
3. PR CI on base `main` must run component, browser and production build steps.
   On `pull_request`, artifact upload and deploy remain **skipped** by the
   existing workflow conditions.
4. Confirm existing M0 challenges/project workshops, M1 search/navigation,
   M2 journals/roadmap/prerequisites, XP awards and dashboard progress still pass.
5. Review the explicit limitations before approving merge; deployment is out of
   scope of this branch.
