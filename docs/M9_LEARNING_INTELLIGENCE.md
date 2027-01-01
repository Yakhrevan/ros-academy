# M9: Learning intelligence

Open **Learning coach** in the sidebar or navigate to `#/coach`.

- Five project pathways connect published lessons, two distinct evidence types per skill (one concept question and one scored synthetic trace), a linked hands-on simulator, and a project deliverable. Existing project and course IDs remain unchanged. Eight planned M8 topic links are included when those lessons are published; unavailable topics are simply omitted.
- Recommendations show a reason. For the chosen pathway: prioritize a missed case; then a missed existing lesson check (or its advisory prerequisite); then an untried case; then a due case; and finally ready lesson preparation or a project. Existing lesson assessments are read but not modified. A lack of results is not a weakness.
- A missed or assisted case enters the revision queue immediately. An independent pass is scheduled for review after three days. Analytics report newest evidence per case and counts of attempts in the latest seven days. A learner may retry any case; repeated answers do not establish competency.
- Interview rubrics are self-review; showing a rubric is not assessment evidence. Project steps are safe simulated or desktop evidence only.
- A small, synchronous `TutorHintProvider` interface resolves curated hints by case ID. There is no external model, network request, telemetry, secret, or account. Any future provider requires explicit consent and review of what would be sent.
- The versioned local record stores only selected answers, hint use, dates and pathway, capped at 200. It does not update lessons, existing assessments, notes, XP or lab passes. Invalid/unsupported records are not overwritten automatically. An in-page warning covers unavailable storage.
- Browser traces are educational. They do not validate production robots, safety functions, or physical motion.

Acceptance: verify direct route and sidebar navigation, pathway filter, progression from review to assisted to independent evidence, persistence, unchanged legacy progress, keyboard score/hint buttons, width at 375 px, project handoff, unscored interview rubrics, and normalization/revision thresholds in unit tests.
