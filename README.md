<div align="center">

# ROS Academy — Interactive Robotics Lab

[![ROS 2 Humble](https://img.shields.io/badge/ROS%202-Humble-1F6FEB?style=for-the-badge&logo=ros&logoColor=white)](https://docs.ros.org/en/humble/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Robotics Learning](https://img.shields.io/badge/Robotics-Learning%20Platform-2563EB?style=for-the-badge)](https://github.com/Yakhrevan/ros-academy)
[![Verify and deploy](https://github.com/Yakhrevan/ros-academy/actions/workflows/deploy.yml/badge.svg)](https://github.com/Yakhrevan/ros-academy/actions/workflows/deploy.yml)

**Explore robotics concepts through structured lessons, interactive visualizations, quizzes, and engineering learning paths.**

[Repository](https://github.com/Yakhrevan/ros-academy) · [ROS 2 Notebook](https://github.com/Yakhrevan/ros2-robotics-engineering-notebook) · [Developer Portfolio](https://yakhrevan.github.io/Yakhrevan-Portfolio/)

</div>

---

## Overview

A visual, gamified learning platform designed to teach robotics from Linux fundamentals through ROS 2 internals and industrial engineering.

**Primary learning baseline:** ROS 2 Humble on Ubuntu 22.04.

### Reviewer quick path

1. [Open the learning app](https://yakhrevan.github.io/ros-academy/) and navigate to the Study (`#/study`) or Mastery (`#/mastery`) dashboard.
2. [Inspect the implementation and evidence matrix](docs/REVIEWER_EVIDENCE.md), including what the browser simulation cannot validate.
3. Check [automated tests and build runs](https://github.com/Yakhrevan/ros-academy/actions/workflows/deploy.yml), or reproduce the commands in [Run locally](#run-locally).

The quizzes and progress history use browser-local storage. These exercises are not a real ROS 2 runtime, hardware test, or professional certification.

## What is included in this first release

- Responsive dashboard with learning-path navigation and XP progress.
- Linux command simulator for common filesystem, process and ROS CLI commands.
- ROS 2 publisher → topic → subscriber message-flow visualization.
- Expandable conceptual ROS 2 communication stack (rclpy/rclcpp → rcl → RMW → DDS).
- Structured lessons with learning objectives, explanations, code examples, expected behavior, industrial context and knowledge checks.
- Interactive quiz feedback, completion tracking and quick challenges.
- Six independent challenge assessments with answer checking, retry, one-time XP and browser-local completion state.
- Four actionable project roadmaps for differential-drive robots, warehouse AMRs, embedded motor integration and drone telemetry. Each has prerequisites, inspection commands, expected evidence and manually checked steps.
- Accurate progress percentages based on published lessons (including paths with no lessons yet), and continuation to the first unfinished lesson.
- Modular learning-path, challenge, project and progress components with automated UI and logic tests.
- Shareable URLs for learning paths, lessons, challenges and project roadmaps, with browser Back/Forward support. GitHub Pages-safe hash routing requires no server redirects.
- Search across lesson topics, descriptions and learning objectives; filter by course, difficulty and incomplete status. All published lessons are discoverable without a result cap.
- Keyboard-first features: `/` focuses lesson search, Escape clears search or closes the mobile menu, a skip-to-content control and visible navigation state.
- Dashboard resume chooses the latest unfinished lesson or next incomplete course item (completed lessons are skipped).
- Personal study dashboard (`#/study`) with published lesson completion, three self-reflection checkpoints per lesson, saved notes and bookmarked lessons.
- Ordered lesson roadmaps include editorial prerequisite suggestions and a direct link to every published lesson; no invented content or locked curriculum gates.
- Lesson journals keep up to 3,000 characters of notes per lesson, bookmarks and optional self-checks in this browser. These do **not** award XP, substitute for quiz grading or change completion flags.
- Mastery & assessment dashboard (`#/mastery`) records explicit quiz submissions, per-command Linux checks and challenge retries; shows per-topic practice evidence, a revision queue, filtered lessons and recent attempts.
- Assessment history is browser-local and independent of XP, course completion, saved notes and self-checks. Standard quizzes now use an explicit **Check answer** button, with repeatable practice and one-time XP.
- GitHub Pages deployment workflow.

## Curriculum roadmap

1. Linux: terminal, filesystem, permissions, processes, shell scripting, networking, SSH and Git.
2. Programming: Python, modern C++, memory, concurrency, CMake and testing.
3. ROS 2 Core: packages, nodes, topics, services, actions, parameters, launch and interfaces.
4. ROS 2 Internals: client libraries, RMW, DDS, discovery, QoS, executors and callback groups.
5. Modeling and simulation: URDF, Xacro, TF2, RViz2, Gazebo and ros2_control.
6. Autonomy: sensors, SLAM, localization, costmaps, planners, controllers and Nav2.
7. Hardware integration: STM32/ESP32, micro-ROS, CAN, drivers, motor control and real-time constraints.
8. Industrial engineering: testing, tracing, CI/CD, deployment, fleet operations, diagnostics, security and safety engineering.

## Run locally

Requires Node.js 20 or newer.

```bash
npm ci
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

Run the automated unit/component tests with `npm test`. The suite covers the simulated terminal,
curriculum/progress data, challenge grading, project roadmaps and interactive UI
flows. Run browser smoke and responsive tests with `npm run test:e2e` after
`npx playwright install chromium`. The dependency lockfile is checked in for
repeatable installations.

### Progress and assessment semantics

Lessons, challenge successes, project self-checks and earned XP are saved in the
current browser's local storage. Challenges check answers as data; text entered
into a challenge is **not** executed. Project step checkboxes are **manual
self-attestations**, not runtime evidence or safety certification. The example
ROS commands in project roadmaps must be run separately in a properly configured
simulation or carefully controlled local environment.

M2 journal notes, bookmarks and personal checkpoints are stored separately under
`ros-academy:study-v1`. They remain on the current browser/device only; clearing
site data removes them. Do not use the study notes to store private credentials
or safety-critical hardware records. Self-checks indicate a learner's personal
reflection, not a verified assessment or certification.

M3 stores up to the latest **400 scored submissions** under
`ros-academy:assessment-v1` (schema version 1). Lesson quizzes and individual
Linux command knowledge checks record answer option indices, result and time;
challenge commands record **only pass/fail**, never the typed text. Unknown
IDs, impossible options and invalid records are rejected when loading saved
history. The dashboard's “On track” category means two consecutive correct
answers to a standard lesson quiz or correct latest submissions for every
published check in a Linux lesson. It does **not** imply verified competence,
real-world ROS or Linux execution, or certification. Retrying the same question
can affect the indicator; there is no spaced-repetition or identity verification.

Previously earned XP and pre-M3 check completions are preserved. Earlier
graded attempts were not recorded and cannot be reconstructed: the dashboard
starts with an empty history until a learner submits a new answer. Browser
data is not synchronized, so clearing it removes assessment evidence.

Milestone 0 engineering findings, change boundaries and verification checklist:
[`docs/M0_AUDIT.md`](docs/M0_AUDIT.md).

Milestone 1 learning UX scope, route examples and verification checklist:
[`docs/M1_AUDIT.md`](docs/M1_AUDIT.md).

Milestone 2 personal learning experience, data behavior and verification:
[`docs/M2_AUDIT.md`](docs/M2_AUDIT.md).

Milestone 3 graded evidence model, security boundaries and test checklist:
[`docs/M3_AUDIT.md`](docs/M3_AUDIT.md).

## Publish with GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and deploys the app on pushes to `main`.

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Open the **Actions** tab and inspect the “Deploy ROS Academy to GitHub Pages” workflow.
4. When the workflow succeeds, the expected site URL is https://yakhrevan.github.io/ros-academy/.

## Important accuracy and safety notes

The Linux terminal and ROS 2 message-flow widgets in this release are **browser-based conceptual simulations**, not a live shell, DDS network or ROS 2 runtime. Real command execution requires an isolated, resource-limited execution environment. Never execute arbitrary learner commands on the web server.

The platform is a growing curriculum starter, not yet a complete industrial certification course. Lesson coverage, tested examples, actual Gazebo/ROS runtime integration, persistent accounts and backend-based progress sync are planned expansion work.
