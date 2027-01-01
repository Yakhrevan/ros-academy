import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Lesson } from "./types/lesson";
import { lessons, paths, phases } from "./data/curriculum";
import { getLinuxCommandOutputs } from "./simulators/linux/commandOutputs";
import { executeCommand } from "./simulators/linux/executeCommand";
import LessonCard from "./components/learning/LessonCard";
import LessonExplorer from "./components/learning/LessonExplorer";
import LessonJournal from "./components/learning/LessonJournal";
import StudyDashboard from "./components/learning/StudyDashboard";
import MasteryDashboard from "./components/learning/MasteryDashboard";
import CoursePathDetail from "./components/learning/CoursePathDetail";
import { normalizeCompletedLessons, progressForPath } from "./utils/progress";
import { useAcademyNavigation } from "./navigation/useAcademyNavigation";
import { useStudyJournal } from "./hooks/useStudyJournal";
import { useAssessmentHistory } from "./hooks/useAssessmentHistory";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  Atom,
  BookOpen,
  Bot,
  Check,
  ChevronRight,
  CircleHelp,
  Code2,
  Cpu,
  Gamepad2,
  GitBranch,
  GraduationCap,
  Layers3,
  Menu,
  Network,
  NotebookPen,
  ClipboardCheck,
  Compass,
  Play,
  Radio,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  X,
  Zap,
} from "lucide-react";

const LearningCoach = lazy(() => import("./components/learning/LearningCoach"));
const VirtualWorkspace = lazy(() => import("./features/virtualRos/VirtualWorkspace"));

const PracticalLabs = lazy(() => import("./components/labs/PracticalLabs"));
const ChallengesPage = lazy(() => import("./components/games/ChallengesPage"));
const ProjectsPage = lazy(() => import("./components/projects/ProjectsPage"));
const LinuxCommandLessonPlayer = lazy(() => import("./components/learning/LinuxCommandLessonPlayer"));
const ReleaseSettings = lazy(() => import("./features/release/ReleaseSettings"));

function App() {
  const { route, navigate } = useAcademyNavigation();
  const { study, storageError, setNote, toggleBookmark, toggleCheckpoint } = useStudyJournal();
  const { assessment, recordAttempt, storageError: assessmentStorageError } = useAssessmentHistory();
  const active = route.page === "path" ? "path-detail"
    : route.page === "lesson" ? "lesson"
    : route.page === "lab" ? "labs"
    : route.page === "challenge" ? "games"
    : route.page === "project" ? "projects" : route.page;
  const selected = route.page === "lesson"
    ? lessons.find((lesson) => lesson.id === route.lessonId) ?? null : null;
  const selectedPath = route.page === "path" ? route.pathName : "Linux Fundamentals";
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("pwd");
  const [termOutput, setTermOutput] = useState("/home/student");
  const [messageCount, setMessageCount] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [xp, setXp] = useState(0);
  const [showDds, setShowDds] = useState(false);
  const [linuxPath, setLinuxPath] = useState("/home/student");
  const [linuxInput, setLinuxInput] = useState("pwd");
  const [linuxHistory, setLinuxHistory] = useState<string[]>([]);
  const [bootChoice, setBootChoice] = useState("ubuntu");
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const initialRouteRef = useRef(true);
  const preserveSearchFocusRef = useRef(false);
  useEffect(() => {
    if (initialRouteRef.current) { initialRouteRef.current = false; return; }
    if (preserveSearchFocusRef.current) { preserveSearchFocusRef.current = false; return; }
    mainRef.current?.focus();
  }, [route]);
  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen]);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);
  const [toast, setToast] = useState("");
  const [lastLessonId, setLastLessonId] = useState("");
  const [resumeDetails, setResumeDetails] = useState<{
    stepIndex: number;
    activeStage: string;
    cwd: string;
  } | null>(null);
  const [lessonActivity, setLessonActivity] = useState<
    Record<string, { practised: string[]; passedChecks: string[] }>
  >({});
  const [activityReady, setActivityReady] = useState(false);
  const awardedXpRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ros-academy:xp-awards");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed))
          awardedXpRef.current = new Set(
            parsed.filter((key): key is string => typeof key === "string"),
          );
      }
    } catch {
      /* XP awards remain protected for this session if storage is unavailable. */
    }
  }, []);
  const [progressReady, setProgressReady] = useState(false);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        "ros-academy:dashboard-progress",
      );
      if (saved) {
        const data = JSON.parse(saved) as {
          completed?: string[];
          xp?: number;
          lastLessonId?: string;
        };
        setCompleted(normalizeCompletedLessons(data.completed, lessons));
        setXp(
          typeof data.xp === "number" && Number.isFinite(data.xp)
            ? Math.max(0, data.xp)
            : 0,
        );
        setLastLessonId(
          typeof data.lastLessonId === "string" &&
            lessons.some((l) => l.id === data.lastLessonId)
            ? data.lastLessonId
            : "",
        );
      }
    } catch {
      /* Keep the dashboard usable if browser storage is unavailable. */
    } finally {
      setProgressReady(true);
    }
  }, []);
  useEffect(() => {
    if (!progressReady) return;
    try {
      window.localStorage.setItem(
        "ros-academy:dashboard-progress",
        JSON.stringify({ completed, xp, lastLessonId }),
      );
    } catch {
      /* Progress remains available in this session if storage is unavailable. */
    }
  }, [completed, xp, lastLessonId, progressReady]);
  useEffect(() => {
    if (!progressReady || !lastLessonId) {
      setResumeDetails(null);
      return;
    }
    try {
      const raw = window.localStorage.getItem(
        "ros-academy:lesson-position:" + lastLessonId,
      );
      if (!raw) {
        setResumeDetails(null);
        return;
      }
      const saved = JSON.parse(raw) as {
        stepIndex?: number;
        activeStage?: string;
        cwd?: string;
      };
      setResumeDetails({
        stepIndex:
          typeof saved.stepIndex === "number" &&
          Number.isFinite(saved.stepIndex)
            ? Math.max(0, Math.floor(saved.stepIndex))
            : 0,
        activeStage: ["learn", "watch", "practice", "check"].includes(
          saved.activeStage || "",
        )
          ? saved.activeStage || "learn"
          : "learn",
        cwd: typeof saved.cwd === "string" ? saved.cwd : "/home/student",
      });
    } catch {
      setResumeDetails(null);
    }
  }, [lastLessonId, progressReady]);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ros-academy:lesson-activity");
      if (saved) {
        const parsed = JSON.parse(saved) as Record<
          string,
          { practised?: string[]; passedChecks?: string[] }
        >;
        const safe: Record<
          string,
          { practised: string[]; passedChecks: string[] }
        > = {};
        for (const [id, value] of Object.entries(parsed)) {
          if (lessons.some((l) => l.id === id))
            safe[id] = {
              practised: Array.isArray(value.practised)
                ? value.practised.filter((x) => typeof x === "string")
                : [],
              passedChecks: Array.isArray(value.passedChecks)
                ? value.passedChecks.filter((x) => typeof x === "string")
                : [],
            };
        }
        setLessonActivity(safe);
      }
    } catch {
      /* Ignore malformed or unavailable saved activity. */
    } finally {
      setActivityReady(true);
    }
  }, []);
  useEffect(() => {
    if (!activityReady) return;
    try {
      window.localStorage.setItem(
        "ros-academy:lesson-activity",
        JSON.stringify(lessonActivity),
      );
    } catch {
      /* Activity remains available in this session if storage is unavailable. */
    }
  }, [lessonActivity, activityReady]);
  const updateLessonActivity = (
    id: string,
    practised: string[],
    passedChecks: string[],
  ) =>
    setLessonActivity((prev) => {
      const current = prev[id];
      if (
        current &&
        current.practised.length === practised.length &&
        current.passedChecks.length === passedChecks.length &&
        current.practised.every((x) => practised.includes(x)) &&
        current.passedChecks.every((x) => passedChecks.includes(x))
      )
        return prev;
      return { ...prev, [id]: { practised, passedChecks } };
    });
  const lastIncomplete = lessons.find((lesson) => lesson.id === lastLessonId && !completed.includes(lesson.id));
  const nextLesson = lastIncomplete ?? lessons.find((lesson) => !completed.includes(lesson.id)) ?? null;
  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 2200);
  };
  const addXp = (amount: number) => setXp((v) => Math.min(1200, v + amount));
  const addXpOnce = (key: string, amount: number, message: string) => {
    if (awardedXpRef.current.has(key)) {
      notify("XP already earned for this activity");
      return false;
    }
    awardedXpRef.current.add(key);
    try {
      window.localStorage.setItem(
        "ros-academy:xp-awards",
        JSON.stringify([...awardedXpRef.current]),
      );
    } catch {
      /* The in-memory guard still prevents repeat awards during this session. */
    }
    addXp(amount);
    notify(message);
    return true;
  };
  const openLesson = (lesson: Lesson) => {
    setLastLessonId(lesson.id);
    setQuizChoice(null);
    setQuizSubmitted(false);
    navigate({ page: "lesson", lessonId: lesson.id });
    setMobileOpen(false);
  };
  useEffect(() => {
    if (progressReady && route.page === "lesson" && lastLessonId !== route.lessonId) setLastLessonId(route.lessonId);
  }, [progressReady, route, lastLessonId]);
  useEffect(() => { setQuizChoice(null); setQuizSubmitted(false); }, [selected?.id]);
  const toggleComplete = (id: string) => {
    const exists = completed.includes(id);
    setCompleted((prev) =>
      exists ? prev.filter((x) => x !== id) : [...prev, id],
    );
    if (!exists) {
      addXpOnce("lesson-complete:" + id, 20, "Lesson completed · +20 XP");
    } else {
      notify("Lesson marked incomplete");
    }
  };
  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const previousCwd = linuxPath;
    if (cmd === "clear") {
      setLinuxHistory([]);
      setTerm(cmd);
      setTermOutput("Terminal cleared.");
      setLinuxInput("");
      return;
    }
    const result = executeCommand(cmd, linuxPath, []);
    setLinuxPath(result.cwd);
    const value = result.output || result.status;
    setTerm(cmd);
    setTermOutput(value);
    setLinuxHistory((prev) => [
      ...prev.slice(-19),
      previousCwd + "$ " + cmd + "\\n" + value,
    ]);
    setLinuxInput("");
  };
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: Layers3 },
    { id: "paths", label: "Learning path", icon: GitBranch },
    { id: "study", label: "My study dashboard", icon: NotebookPen },
    { id: "mastery", label: "Mastery & assessment", icon: ClipboardCheck },
    { id: "coach", label: "Learning coach", icon: Compass },
    { id: "ros", label: "ROS visualizer", icon: Network },
    { id: "labs", label: "Practical labs", icon: Code2 },
    { id: "workspace", label: "Virtual ROS 2 workspace", icon: Terminal },
    { id: "games", label: "Games & quizzes", icon: Gamepad2 },
    { id: "projects", label: "Projects", icon: Bot },
  ];
  const go = (id: string) => {
    if (id === "dashboard" || id === "paths" || id === "study" || id === "mastery" || id === "coach" || id === "labs" || id === "workspace" || id === "ros" || id === "games" || id === "projects") navigate({ page: id });
    setMobileOpen(false);
  };
  const openPath = (name: string) => {
    setQuizChoice(null);
    setQuizSubmitted(false);
    navigate({ page: "path", pathName: name });
    setMobileOpen(false);
  };
  return (
    <div className="app-shell">
      <button className="skip-link" onClick={() => mainRef.current?.focus()}>Skip to main content</button>
      <header className="topbar">
        <button
          className="mobile-menu icon-button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          aria-controls="academy-navigation"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <button className="brand" onClick={() => go("dashboard")}>
          <span className="brand-icon">
            <Bot size={23} />
          </span>
          <span>
            ROS <b>Academy</b>
            <small>INTERACTIVE ROBOTICS LAB</small>
          </span>
        </button>
        <div className="top-links">
          <button onClick={() => go("paths")}>Learn</button>
          <button onClick={() => go("study")}>My study</button>
          <button onClick={() => go("mastery")}>Mastery</button>
          <button onClick={() => go("games")}>Practice</button>
          <button onClick={() => go("projects")}>Projects</button>
        </div>
        <label className="searchbox">
          <Search size={16} />
          <input
            ref={searchInputRef}
            type="search"
            aria-label="Search lessons and concepts"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (e.target.value.trim() && active !== "paths") {
                preserveSearchFocusRef.current = true;
                go("paths");
              }
            }}
            onKeyDown={(event) => { if (event.key === "Escape") { setSearch(""); event.currentTarget.blur(); } }}
            placeholder="Search concepts, lessons…"
          />
        </label>
        <div className="xp-pill">
          <Trophy size={16} />
          <span>
            <b>Level {Math.floor(xp / 100) + 1}</b>
            <small>{xp} XP</small>
          </span>
          <div className="xp-track">
            <i style={{ width: (xp % 100) + "%" }} />
          </div>
        </div>
      </header>
      <div className="app-layout">
        {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
        <aside id="academy-navigation" aria-label="Academy navigation" className={"sidebar " + (mobileOpen ? "open" : "")}>
          <div className="sidebar-label">WORKSPACE</div>
          {nav.map((n) => (
            <button
              key={n.id}
              className={"nav-item " + ((n.id === "paths" && (active === "path-detail" || active === "lesson") || active === n.id) ? "active" : "")}
              aria-current={(n.id === "paths" && (active === "path-detail" || active === "lesson") || active === n.id) ? "page" : undefined}
              onClick={() => go(n.id)}
            >
              <n.icon size={17} />
              {n.label}
            </button>
          ))}
          <div className="sidebar-label spaced">CURRICULUM</div>
          {phases.map((p, i) => (
            <button key={p} className="phase-link" onClick={() => openPath(p)}>
              <span className={"phase-dot c" + i} />
              {p}
              <ChevronRight size={13} />
            </button>
          ))}
          <div className="sidebar-note">
            <Sparkles size={17} />
            <b>Learn by understanding</b>
            <p>
              Visualize a concept, experiment with it, then test your mental
              model.
            </p>
          </div>
          <div className="sidebar-foot">ROS 2 HUMBLE · UBUNTU 22.04</div>
        </aside>
        <main id="main-content" className="main-content" ref={mainRef} tabIndex={-1}>
          <Suspense fallback={<p role="status">Loading Academy page…</p>}>
          {active === "release" ? <ReleaseSettings /> : selected ? (
            selected.phase === "Linux Fundamentals" ? (
              <LinuxCommandLessonPlayer
                lesson={selected}
                completed={completed.includes(selected.id)}
                onProgressChange={updateLessonActivity}
                onQuizAttempt={(lessonId, stepId, choice, correct) => recordAttempt({ kind: 'lesson', targetId: lessonId, checkId: stepId, choice, correct })}
                onBack={() => openPath("Linux Fundamentals")}
                onComplete={toggleComplete}
                onPreviousLesson={() => {
                  const list = lessons.filter(
                    (l) => l.phase === selected.phase,
                  );
                  const index = list.findIndex((l) => l.id === selected.id);
                  if (index > 0) openLesson(list[index - 1]);
                }}
                onNextLesson={() => {
                  const list = lessons.filter(
                    (l) => l.phase === selected.phase,
                  );
                  const index = list.findIndex((l) => l.id === selected.id);
                  if (index < list.length - 1) openLesson(list[index + 1]);
                  else openPath("Programming for Robotics");
                }}
                canGoPrevious={
                  lessons
                    .filter((l) => l.phase === selected.phase)
                    .findIndex((l) => l.id === selected.id) > 0
                }
                canGoNext={
                  lessons
                    .filter((l) => l.phase === selected.phase)
                    .findIndex((l) => l.id === selected.id) <
                    lessons.filter((l) => l.phase === selected.phase).length -
                      1 || selected.phase === "Linux Fundamentals"
                }
              />
            ) : (
              <section className="lesson-page">
                <button
                  className="back-link"
                  onClick={() =>
                    openPath(
                      selected.phase === "Programming"
                        ? "Programming for Robotics"
                        : selected.phase === "Industrial Robotics"
                          ? "Industrial Engineering"
                          : selected.phase,
                    )
                  }
                >
                  ← Back to {selected.phase}
                </button>
                <div className="lesson-hero">
                  <div>
                    <span className="eyebrow">
                      {selected.phase} · {selected.level}
                    </span>
                    <h1>{selected.title}</h1>
                    <p>{selected.description}</p>
                    <div className="hero-meta">
                      <span>
                        <BookOpen size={14} />
                        {selected.duration}
                      </span>
                      <span>
                        <Layers3 size={14} />
                        {selected.objectives.length} objectives
                      </span>
                    </div>
                  </div>
                  <div className="lesson-big-icon">{selected.icon}</div>
                </div>
                <div className="lesson-columns">
                  <div className="stack">
                    <article className="panel">
                      <div className="panel-heading">
                        <span className="step-number">01</span>
                        <div>
                          <h2>Understand the concept</h2>
                          <p>
                            Build the mental model before memorizing commands.
                          </p>
                        </div>
                      </div>
                      <p className="body-copy">{selected.explanation}</p>
                      <h3>Learning objectives</h3>
                      <ul className="objective-list">
                        {selected.objectives.map((o) => (
                          <li key={o}>
                            <Check size={15} />
                            {o}
                          </li>
                        ))}
                      </ul>
                    </article>
                    <article className="panel">
                      <div className="panel-heading">
                        <span className="step-number">02</span>
                        <div>
                          <h2>Try the example</h2>
                          <p>Read each command and predict the result.</p>
                        </div>
                      </div>
                      <pre className="code-block">
                        <code>{selected.example}</code>
                      </pre>
                      <div className="output-label">EXPECTED BEHAVIOR</div>
                      <pre className="output-block">{selected.output}</pre>
                    </article>
                    <article className="panel">
                      <div className="panel-heading">
                        <span className="step-number">03</span>
                        <div>
                          <h2>{selected.practice ? "Apply it in practice" : "Industrial connection"}</h2>
                          <p>{selected.practice ? "Try the task before checking your evidence." : "Why this knowledge matters on a real robot."}</p>
                        </div>
                      </div>
                      {selected.practice ? <>
                        <p className="body-copy">{selected.practice.task}</p>
                        <details className="professional-evidence" key={selected.id}>
                          <summary>Check expected evidence</summary>
                          <p className="body-copy">{selected.practice.evidence}</p>
                        </details>
                        <p className="body-copy">
                          Reference: <a href={selected.practice.reference.url}>{selected.practice.reference.label}</a>
                        </p>
                      </> : <p className="body-copy">{selected.industrial}</p>}
                    </article>
                  </div>
                  <div className="stack">
                    <article className="panel quiz-panel">
                      <div className="panel-heading">
                        <span className="step-number purple">04</span>
                        <div>
                          <h2>Knowledge check</h2>
                          <p>Choose the best answer.</p>
                        </div>
                      </div>
                      <h3>{selected.quiz}</h3>
                      <div className="answer-list">
                        {selected.options.map((o, i) => (
                          <button
                            key={o}
                            className={
                              "answer-option " +
                              (quizChoice === i
                                ? quizSubmitted ? i === selected.answer ? "correct" : "wrong" : "challenge-selected"
                                : "")
                            }
                            aria-pressed={quizChoice === i}
                            disabled={quizSubmitted}
                            onClick={() => {
                              setQuizChoice(i);
                            }}
                          >
                            <span>{String.fromCharCode(65 + i)}</span>
                            {o}
                            {quizSubmitted && quizChoice === i && i === selected.answer ? (
                              <Check size={16} />
                            ) : null}
                          </button>
                        ))}
                      </div>
                      {!quizSubmitted ? <button className="button-secondary full mastery-submit" disabled={quizChoice === null}
                        onClick={() => {
                          if (quizChoice === null) return;
                          const correct = quizChoice === selected.answer;
                          setQuizSubmitted(true);
                          recordAttempt({ kind: 'lesson', targetId: selected.id, checkId: 'quiz', choice: quizChoice, correct });
                          if (correct) addXpOnce('lesson-quiz:' + selected.id, 10, 'Correct answer · +10 XP');
                        }}>Check answer</button> : null}
                      {quizSubmitted && quizChoice !== null && (
                        <div
                          role="status"
                          aria-live="polite"
                          className={
                            "explanation-box " +
                            (quizChoice === selected.answer
                              ? "good"
                              : "try-again")
                          }
                        >
                          <b>
                            {quizChoice === selected.answer
                              ? "Correct — here is why"
                              : "Not quite. Review the concept."}
                          </b>
                          <p>{selected.why}</p>
                          <button className="button-secondary mastery-retry" onClick={() => { setQuizSubmitted(false); setQuizChoice(null); }}>
                            {quizChoice === selected.answer ? 'Practise again' : 'Try again'}
                          </button>
                        </div>
                      )}
                      <button
                        className="button-primary full"
                        onClick={() => toggleComplete(selected.id)}
                      >
                        {completed.includes(selected.id) ? (
                          <>
                            <Check size={16} /> Completed · mark incomplete
                          </>
                        ) : (
                          <>
                            Mark lesson complete <ArrowRight size={16} />
                          </>
                        )}
                      </button>
                    </article>
                  </div>
                </div>
                <article className="panel lesson-practice-panel">
                  <div className="panel-heading">
                    <span className="step-number">05</span>
                    <div>
                      <h2>Try it yourself — virtual terminal</h2>
                      <p>
                        Type a command, run it, compare the result and
                        experiment safely. This terminal is simulated.
                      </p>
                    </div>
                  </div>
                  <div className="lesson-command-map">
                    <span className="eyebrow">COMMANDS IN THIS LESSON</span>
                    {selected.example
                      .split("\n")
                      .filter((line) => line.trim())
                      .map((command, i) => (
                        <div className="command-breakdown" key={i}>
                          <div>
                            <code>{command}</code>
                            <p>
                              {(
                                {
                                  pwd: "Prints the absolute path of the shell’s current working directory.",
                                  ls: "Lists entries in the current directory.",
                                  "ls -la":
                                    "Lists hidden and visible entries with permissions, ownership and timestamps.",
                                  "cd ~/ros2_ws":
                                    "Changes the shell’s current directory to the ROS workspace.",
                                  "cd ..": "Moves to the parent directory.",
                                  "ps -ef":
                                    "Lists processes in a full-format view; PID identifies each process.",
                                  "echo $PATH":
                                    "Prints the colon-separated directories searched for executable commands.",
                                  "kill -TERM <pid>":
                                    "Requests graceful termination of the process with that PID; replace the placeholder with a real PID in a real system.",
                                  "ls -l deploy.sh":
                                    "Shows file permissions, owner, group, size and modification time.",
                                  "chmod u+x deploy.sh":
                                    "Adds execute permission for the file owner; changes permissions on a real system.",
                                  'printf "node\\nros2\\nlinux\\n" | grep ros2':
                                    "Sends printf output through a pipe; grep prints only lines matching ros2.",
                                  "echo $HOME":
                                    "Prints the current user’s home directory.",
                                  "ls > files.txt":
                                    "Redirects the listing into files.txt, replacing that file if it already exists.",
                                  "sudo apt update":
                                    "Refreshes package index metadata; does not itself upgrade installed packages.",
                                  "sudo apt install ros-humble-desktop":
                                    "Installs the named package and dependencies on a configured Ubuntu system.",
                                  "source /opt/ros/humble/setup.bash":
                                    "Loads ROS 2 environment variables into the current shell.",
                                  "echo $ROS_DISTRO":
                                    "Prints the ROS distribution environment variable if it has been sourced.",
                                  "ip addr":
                                    "Displays network interfaces and their IP addresses.",
                                  "ip route":
                                    "Displays the kernel routing table.",
                                  uptime:
                                    "Shows elapsed time since boot, logged-in users and 1/5/15-minute load averages.",
                                  "who -b":
                                    "Reports the last system boot time when the accounting data is available.",
                                  "systemd-analyze time":
                                    "Summarizes startup time for firmware, loader, kernel and userspace where supported.",
                                  "systemctl --failed":
                                    "Lists systemd units that are currently in a failed state.",
                                  lsblk:
                                    "Lists block devices such as SSDs and partitions.",
                                  lsusb:
                                    "Lists USB devices visible to the system.",
                                  lspci:
                                    "Lists PCI/PCIe devices and controllers.",
                                  "ip link":
                                    "Lists network interfaces; a configured SocketCAN device may appear as can0.",
                                  dmesg:
                                    "Shows kernel ring-buffer messages, often useful for driver and hardware events.",
                                } as Record<string, string>
                              )[command] ||
                                "Study the command from this lesson: identify the command, its arguments, the expected side effect and how you would verify the result."}
                            </p>
                          </div>
                          <button
                            className="command-use-button"
                            onClick={() => {
                              setLinuxInput(command);
                              runCommand(command);
                            }}
                          >
                            Try
                          </button>
                        </div>
                      ))}
                  </div>
                  <div className="terminal-lab lesson-terminal">
                    <div className="terminal-top">
                      <div className="window-dots">
                        <i />
                        <i />
                        <i />
                      </div>
                      <span>
                        student@robot-lab:{" "}
                        {linuxPath === "/"
                          ? "/"
                          : linuxPath.replace("/home/student", "~") || "~"}
                      </span>
                      <span className="safe-label">
                        <ShieldCheck size={13} /> SIMULATED
                      </span>
                    </div>
                    <div className="terminal-body">
                      <div className="terminal-prompt">
                        student@robot-lab:
                        {linuxPath.replace("/home/student", "~") || "/"}${" "}
                        <b>{term}</b>
                      </div>
                      <pre>{termOutput}</pre>
                      <div className="terminal-prompt">
                        student@robot-lab:
                        {linuxPath.replace("/home/student", "~") || "/"}${" "}
                        <span className="cursor">▍</span>
                      </div>
                    </div>
                    <form
                      className="virtual-terminal-input"
                      onSubmit={(e) => {
                        e.preventDefault();
                        runCommand(linuxInput);
                      }}
                    >
                      <span>$</span>
                      <input
                        aria-label="Type a practice command"
                        value={linuxInput}
                        onChange={(e) => setLinuxInput(e.target.value)}
                        placeholder="Type a command from this lesson…"
                        autoComplete="off"
                      />
                      <button className="button-primary" type="submit">
                        <Play size={14} /> Run
                      </button>
                    </form>
                    <div className="command-reminder">
                      <span className="eyebrow">
                        QUICK REMINDER · TAP TO TYPE
                      </span>
                      <div>
                        {Array.from(
                          new Set(
                            selected.example
                              .split("\n")
                              .filter((line) => line.trim()),
                          ),
                        ).map((command) => (
                          <button
                            key={command}
                            onClick={() => setLinuxInput(command)}
                          >
                            <code>{command}</code>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="terminal-history">
                      <div className="log-header">RECENT COMMANDS</div>
                      {linuxHistory.length === 0 ? (
                        <p className="muted">
                          Your practice history appears here.
                        </p>
                      ) : (
                        linuxHistory
                          .slice()
                          .reverse()
                          .map((line, i) => <pre key={i}>{line}</pre>)
                      )}
                    </div>
                  </div>
                </article>
                <div className="lesson-prev-next">
                  <button
                    className="button-secondary"
                    disabled={(() => {
                      const list = lessons.filter(
                        (l) => l.phase === selected.phase,
                      );
                      return list.findIndex((l) => l.id === selected.id) <= 0;
                    })()}
                    onClick={() => {
                      const list = lessons.filter(
                        (l) => l.phase === selected.phase,
                      );
                      const i = list.findIndex((l) => l.id === selected.id);
                      if (i > 0) openLesson(list[i - 1]);
                    }}
                  >
                    ← Previous
                  </button>
                  <span>{selected.phase}</span>
                  <button
                    className="button-primary"
                    disabled={(() => {
                      const list = lessons.filter(
                        (l) => l.phase === selected.phase,
                      );
                      return (
                        list.findIndex((l) => l.id === selected.id) >=
                        list.length - 1
                      );
                    })()}
                    onClick={() => {
                      const list = lessons.filter(
                        (l) => l.phase === selected.phase,
                      );
                      const i = list.findIndex((l) => l.id === selected.id);
                      if (i < list.length - 1) openLesson(list[i + 1]);
                    }}
                  >
                    Next →
                  </button>
                </div>
              </section>
            )
          ) : active === "path-detail" ? (
            <CoursePathDetail
              pathName={selectedPath}
              completed={completed}
              study={study}
              onToggleBookmark={toggleBookmark}
              onBack={() => go("paths")}
              onSelectPath={openPath}
              onOpenLesson={openLesson}
            />
          ) : active === "study" ? (
            <StudyDashboard completed={completed} study={study} onOpenLesson={openLesson} onOpenPath={openPath}/>
          ) : active === "mastery" ? (
            <MasteryDashboard attempts={assessment.attempts} completed={completed} storageError={assessmentStorageError}
              onOpenLesson={openLesson} onOpenChallenge={(id) => navigate({ page: 'challenge', challengeId: id })}/>
          ) : active === "coach" ? (
            <Suspense fallback={<p>Loading learning coach…</p>}>
              <LearningCoach attempts={assessment.attempts} completed={completed}
                onOpenLesson={openLesson} onOpenProject={(id) => navigate({ page: 'project', projectId: id })}
                onOpenLab={(id) => navigate({ page: 'lab', labId: id })}/>
            </Suspense>
          ) : active === "workspace" ? (
            <Suspense fallback={<p>Loading virtual workspace…</p>}><VirtualWorkspace /></Suspense>
          ) : active === "labs" ? (
            <PracticalLabs selectedId={route.page === "lab" ? route.labId : null} onSelect={(id) => navigate(id ? { page: "lab", labId: id } : { page: "labs" })}/>
          ) : active === "ros" ? (
            <section>
              <div className="page-heading">
                <span className="eyebrow">INTERACTIVE VISUALIZATION</span>
                <h1>
                  ROS 2 <span className="gradient-text">Communication Lab</span>
                </h1>
                <p>
                  Step through the path from a publisher node to a subscriber
                  callback.
                </p>
              </div>
              <div className="panel graph-panel">
                <div className="panel-heading">
                  <span className="step-number">01</span>
                  <div>
                    <h2>Message flow explorer</h2>
                    <p>Illustrative event flow · not a live ROS runtime</p>
                  </div>
                </div>
                <div className="big-graph">
                  <div className="graph-node publisher">
                    <Radio />
                    <b>Sensor node</b>
                    <small>Publisher</small>
                    <code>publish(msg)</code>
                  </div>
                  <div className="graph-link">
                    <span>typed message</span>
                    <ArrowRight />
                    <i className={messageCount % 2 ? "pulse" : ""} />
                  </div>
                  <div className="graph-node topic-node">
                    <Network />
                    <b>/temperature</b>
                    <small>std_msgs/msg/Float32</small>
                    <code>Topic</code>
                  </div>
                  <div className="graph-link">
                    <span>delivery if compatible</span>
                    <ArrowRight />
                    <i className={messageCount % 2 ? "pulse" : ""} />
                  </div>
                  <div className="graph-node subscriber">
                    <Activity />
                    <b>Display node</b>
                    <small>Subscription</small>
                    <code>callback(msg)</code>
                  </div>
                </div>
                <div className="graph-controls">
                  <button
                    className="button-primary"
                    onClick={() => {
                      setMessageCount((v) => v + 1);
                      if (
                        !addXpOnce(
                          "ros-visualizer:first-message",
                          5,
                          "First message simulated · +5 XP",
                        )
                      )
                        notify("Message event simulated");
                    }}
                  >
                    <Play size={15} /> Publish message
                  </button>
                  <button
                    className="button-secondary"
                    onClick={() => setMessageCount(0)}
                  >
                    <RotateCcw size={15} /> Reset
                  </button>
                  <span className="event-count">
                    Messages simulated: <b>{messageCount}</b>
                  </span>
                </div>
                <div className="event-log">
                  <div className="log-header">
                    EVENT TRACE <span>latest event first</span>
                  </div>
                  {messageCount === 0 ? (
                    <p className="muted">
                      Press “Publish message” to step through a message event.
                    </p>
                  ) : (
                    <>
                      {[...Array(Math.min(messageCount, 4))].map((_, i) => (
                        <div className="log-line" key={messageCount - i}>
                          <span className="log-time">
                            T+{(messageCount - i) * 10} ms
                          </span>
                          <span className="log-ok">●</span> Publisher sends
                          message #{messageCount - i} → topic → subscriber
                          callback scheduled
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
              <div className="concept-grid">
                <article className="panel">
                  <span className="concept-icon green">
                    <Bot />
                  </span>
                  <h3>Node</h3>
                  <p>
                    A process-level ROS computation unit that creates
                    publishers, subscriptions, services and actions.
                  </p>
                </article>
                <article className="panel">
                  <span className="concept-icon purple">
                    <Network />
                  </span>
                  <h3>Topic</h3>
                  <p>
                    A named, typed publish/subscribe channel. The topic itself
                    does not execute application code.
                  </p>
                </article>
                <article className="panel">
                  <span className="concept-icon blue">
                    <Layers3 />
                  </span>
                  <h3>Message</h3>
                  <p>
                    A typed data structure, such as Float32, LaserScan, Image or
                    Odometry.
                  </p>
                </article>
              </div>
              <article className="panel dds-panel">
                <div className="panel-heading">
                  <span className="step-number purple">02</span>
                  <div>
                    <h2>What happens underneath?</h2>
                    <p>Expand the conceptual ROS 2 communication stack.</p>
                  </div>
                </div>
                <button
                  className="button-secondary"
                  onClick={() => setShowDds(!showDds)}
                >
                  {showDds ? "Hide internals" : "Inspect middleware layers"}{" "}
                  <ChevronRight size={15} />
                </button>
                {showDds && (
                  <div className="layer-stack">
                    {[
                      ["Application node", "Your publisher/subscriber logic"],
                      ["rclpy / rclcpp", "Language-specific client library"],
                      ["rcl", "Common client library"],
                      ["RMW", "Middleware abstraction"],
                      [
                        "DDS implementation",
                        "Discovery, endpoints and transport",
                      ],
                      [
                        "Network / shared memory",
                        "Data path depends on configuration",
                      ],
                    ].map(([a, b], i) => (
                      <div className="layer-row" key={a}>
                        <span>{i + 1}</span>
                        <div>
                          <b>{a}</b>
                          <small>{b}</small>
                        </div>
                        {i < 5 && <ArrowDown size={15} />}
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </section>
          ) : active === "games" ? (
            <ChallengesPage
              selectedId={route.page === "challenge" ? route.challengeId : null}
              onSelectChallenge={(id) => navigate(id ? { page: "challenge", challengeId: id } : { page: "games" })}
              onCorrect={(id) => addXpOnce("challenge:" + id, 15, "Challenge passed · +15 XP")}
              onAttempt={(id, choice, correct) => recordAttempt({ kind: 'challenge', targetId: id, checkId: 'challenge', choice, correct })}
              onOpenLesson={(id) => { const lesson = lessons.find((item) => item.id === id); if (lesson) openLesson(lesson); }}
            />
          ) : active === "projects" ? (
            <ProjectsPage
              selectedId={route.page === "project" ? route.projectId : null}
              onSelectProject={(id) => navigate(id ? { page: "project", projectId: id } : { page: "projects" })}
              onOpenLesson={(id) => { const lesson = lessons.find((item) => item.id === id); if (lesson) openLesson(lesson); }}
            />
          ) : active === "paths" ? (
            <section>
              <div className="page-heading">
                <span className="eyebrow">ZERO TO INDUSTRIAL LEVEL</span>
                <h1>
                  Your robotics{" "}
                  <span className="gradient-text">learning path</span>
                </h1>
                <p>
                  Follow the prerequisite order or search for a specific
                  concept. Lessons include explanations, examples, knowledge
                  checks and real-world context.
                </p>
              </div>
              <div className="curriculum-grid">
                {paths.map((p, i) => (
                  <article
                    className={"panel curriculum-card " + p.color}
                    key={p.name}
                  >
                    <div className="curriculum-top">
                      <span className="curriculum-icon">{p.icon}</span>
                    <span className="tag">{progressForPath(p.name, lessons, completed).total} available</span>
                    </div>
                    <span className="eyebrow">
                      PHASE {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3>{p.name}</h3>
                    <p>{p.desc}</p>
                    <div className="mini-progress">
                      <i
                        style={{
                          width: progressForPath(p.name, lessons, completed).percent + "%",
                        }}
                      />
                    </div>
                    <button
                      className="button-secondary"
                      onClick={() => openPath(p.name)}
                    >
                      Explore lessons <ArrowRight size={15} />
                    </button>
                  </article>
                ))}
              </div>
              <LessonExplorer query={search} onQueryChange={setSearch} completed={completed} onOpenLesson={openLesson} />
            </section>
          ) : (
            <>
              <section className="welcome-hero">
                <div className="hero-copy">
                  <span className="eyebrow">
                    <Sparkles size={13} /> THE INTERACTIVE ROBOTICS LAB
                  </span>
                  <h1>
                    Understand how
                    <br />
                    <span className="gradient-text">robots really work.</span>
                  </h1>
                  <p>
                    From your first Linux command to production-grade ROS 2
                    systems. Every concept explained, visualized, practiced and
                    tested.
                  </p>
                  <div className="hero-actions">
                    <button
                      className="button-primary"
                      onClick={() => go("paths")}
                    >
                      Start learning <ArrowRight size={16} />
                    </button>
                    <button
                      className="button-secondary"
                      onClick={() => go("ros")}
                    >
                      <Play size={15} /> Try visualizer
                    </button>
                  </div>
                  <div className="hero-proof">
                    <span>
                      <Check size={14} /> Step-by-step
                    </span>
                    <span>
                      <Check size={14} /> Interactive labs
                    </span>
                    <span>
                      <Check size={14} /> Real engineering context
                    </span>
                  </div>
                </div>
                <div className="hero-art">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <div className="robot-emoji">🤖</div>
                  <div className="float-card card-node">
                    <Network size={16} />
                    <span>
                      <b>ROS Graph</b>
                      <small>Nodes connected</small>
                    </span>
                  </div>
                  <div className="float-card card-linux">
                    <Terminal size={16} />
                    <span>
                      <b>Linux ready</b>
                      <small>Terminal lab</small>
                    </span>
                  </div>
                  <div className="float-card card-sensor">
                    <Radio size={16} />
                    <span>
                      <b>Sensor stream</b>
                      <small>Data visualized</small>
                    </span>
                  </div>
                </div>
              </section>
              <section className="dashboard-progress-overview">
                <div className="dashboard-progress-heading">
                  <div>
                    <span className="eyebrow">YOUR LEARNING STATUS</span>
                    <h2>Progress at a glance</h2>
                    <p>
                      Your completed lessons and saved learning position, stored
                      on this browser.
                    </p>
                  </div>
                  <span className="dashboard-progress-badge">
                    <Check size={14} />
                    {completed.length} completed
                  </span>
                </div>
                <div className="dashboard-progress-metrics">
                  <div>
                    <span>Course completion</span>
                    <b>
                      {Math.round(
                        (completed.length / Math.max(lessons.length, 1)) * 100,
                      )}
                      %
                    </b>
                    <div className="dashboard-progress-track">
                      <i
                        style={{
                          width:
                            Math.min(
                              100,
                              (completed.length / Math.max(lessons.length, 1)) *
                                100,
                            ) + "%",
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <span>Lessons completed</span>
                    <b>
                      {completed.length} <small>/ {lessons.length}</small>
                    </b>
                    <p>Keep moving one lesson at a time.</p>
                  </div>
                  <div>
                    <span>Learning XP</span>
                    <b>
                      {xp} <small>XP</small>
                    </b>
                    <p>Earn XP from practice and correct answers.</p>
                  </div>
                </div>
                <div className="dashboard-activity-summary">
                  <div>
                    <span className="eyebrow">PRACTICE ACTIVITY</span>
                    <b>
                      {Object.values(lessonActivity).reduce(
                        (sum, item) => sum + item.practised.length,
                        0,
                      )}
                    </b>
                    <small>Commands practised</small>
                  </div>
                  <div>
                    <span className="eyebrow">ASSESSMENT ACTIVITY</span>
                    <b>
                      {Object.values(lessonActivity).reduce(
                        (sum, item) => sum + item.passedChecks.length,
                        0,
                      )}
                    </b>
                    <small>Knowledge checks passed</small>
                  </div>
                  <p>
                    Lesson practice and assessment progress is saved on this
                    browser and reflected here.
                  </p>
                </div>
                <div className="dashboard-resume-row">
                  <div className="dashboard-resume-copy">
                    <span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span>
                    <b>
                      {nextLesson?.title || "All available lessons completed"}
                    </b>
                    <small>
                      {lastIncomplete
                        ? "Continue your most recently opened lesson."
                        : nextLesson ? "Start with the next lesson that is not marked complete." : "Great work! Explore paths and revisit any topic."}
                    </small>
                    {lastIncomplete?.phase === "Linux Fundamentals" && (
                      <div className="resume-position-details">
                        <span>
                          <b>Command</b>{" "}
                          {resumeDetails ? resumeDetails.stepIndex + 1 : 1}
                        </span>
                        <span>
                          <b>Stage</b>{" "}
                          {
                            (
                              {
                                learn: "Learn",
                                watch: "Watch",
                                practice: "Practise",
                                check: "Check",
                              } as Record<string, string>
                            )[resumeDetails?.activeStage || "learn"]
                          }
                        </span>
                        <span>
                          <b>Directory</b>{" "}
                          {resumeDetails?.cwd?.replace("/home/student", "~") ||
                            "~"}
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    className="button-primary"
                    onClick={() => {
                      if (nextLesson) openLesson(nextLesson);
                      else go("paths");
                    }}
                  >
                    {lastIncomplete ? "Resume lesson" : nextLesson ? "Start next lesson" : "Browse paths"}{" "}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </section>
              <StudyDashboard compact completed={completed} study={study} onOpenLesson={openLesson} onOpenPath={openPath} onOpenDashboard={() => go("study")}/>
              <MasteryDashboard compact attempts={assessment.attempts} completed={completed} storageError={assessmentStorageError}
                onOpenLesson={openLesson} onOpenChallenge={(id) => navigate({ page: 'challenge', challengeId: id })}
                onOpenDashboard={() => go('mastery')}/>
              <section className="course-progress-section">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">COURSE BREAKDOWN</span>
                    <h2>Progress by learning path</h2>
                  </div>
                  <button className="text-button" onClick={() => go("paths")}>
                    Explore all paths <ArrowRight size={15} />
                  </button>
                </div>
                <div className="course-progress-grid">
                  {paths.map((path, index) => {
                    const { done, total, percent } = progressForPath(path.name, lessons, completed);
                    return (
                      <article className="course-progress-card" key={path.name}>
                        <div className="course-progress-card-top">
                          <span
                            className={"course-progress-icon " + path.color}
                          >
                            {path.icon}
                          </span>
                          <span className="course-progress-phase">
                            PHASE {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <h3>{path.name}</h3>
                        <p>
                          {total
                            ? done +
                              " of " +
                              total +
                              " lessons completed"
                            : "Lessons coming soon"}
                        </p>
                        <div className="course-progress-track">
                          <i style={{ width: percent + "%" }} />
                        </div>
                        <div className="course-progress-card-bottom">
                          <b>{percent}%</b>
                          <button onClick={() => openPath(path.name)}>
                            {total ? "Continue" : "Explore"}{" "}
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
              <section className="stats-row">
                <div className="stat">
                  <BookOpen />
                  <span>
                    <b>{lessons.length} starter lessons</b>
                    <small>Structured learning</small>
                  </span>
                </div>
                <div className="stat">
                  <Activity />
                  <span>
                    <b>8 learning phases</b>
                    <small>Beginner to industrial</small>
                  </span>
                </div>
                <div className="stat">
                  <Gamepad2 />
                  <span>
                    <b>Interactive practice</b>
                    <small>Quizzes and labs</small>
                  </span>
                </div>
                <div className="stat">
                  <GraduationCap />
                  <span>
                    <b>Project focused</b>
                    <small>Build real skills</small>
                  </span>
                </div>
              </section>
              <div className="section-heading">
                <div>
                  <span className="eyebrow">YOUR ROADMAP</span>
                  <h2>Choose a learning path</h2>
                </div>
                <button className="text-button" onClick={() => go("paths")}>
                  View all phases <ArrowRight size={15} />
                </button>
              </div>
              <div className="path-cards">
                {paths.slice(0, 3).map((p, i) => (
                  <button
                    className={"path-card " + p.color}
                    key={p.name}
                    onClick={() => openPath(p.name)}
                  >
                    <span className="path-icon">{p.icon}</span>
                    <span className="eyebrow">
                      PHASE {String(i + 1).padStart(2, "0")} · {progressForPath(p.name, lessons, completed).total} available lessons
                    </span>
                    <b>{p.name}</b>
                    <small>{p.desc}</small>
                    <span className="path-link">
                      Explore path <ArrowRight size={14} />
                    </span>
                  </button>
                ))}
              </div>
              <div className="dashboard-grid">
                <article className="panel">
                  <div className="panel-heading">
                    <span className="heading-icon mint">
                      <Terminal />
                    </span>
                    <div>
                      <h2>Linux Lab</h2>
                      <p>Run common commands in a safe simulator</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => {
                        setSearch("Linux Fundamentals");
                        go("paths");
                      }}
                    >
                      Open Linux path <ChevronRight size={14} />
                    </button>
                  </div>
                  <div className="mini-terminal">
                    <div className="terminal-top">
                      <div className="window-dots">
                        <i />
                        <i />
                        <i />
                      </div>
                      <span>student@robot-lab: ~</span>
                    </div>
                    <div className="mini-term-body">
                      <span className="term-green">student@robot-lab:~$</span>{" "}
                      {term}
                      <br />
                      <span className="term-output">
                        {termOutput.split("\n")[0]}
                      </span>
                    </div>
                    <div className="quick-commands">
                      {["pwd", "ls", "ps -ef"].map((c) => (
                        <button key={c} onClick={() => runCommand(c)}>
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
                <article className="panel">
                  <div className="panel-heading">
                    <span className="heading-icon purple">
                      <Network />
                    </span>
                    <div>
                      <h2>ROS 2 message flow</h2>
                      <p>Publisher → topic → subscriber</p>
                    </div>
                    <button className="text-button" onClick={() => go("ros")}>
                      Open lab <ChevronRight size={14} />
                    </button>
                  </div>
                  <div className="mini-graph">
                    <div className="mini-node green">Publisher</div>
                    <ArrowRight className="mini-arrow" />
                    <div className="mini-node purple">/chatter</div>
                    <ArrowRight className="mini-arrow" />
                    <div className="mini-node blue">Subscriber</div>
                  </div>
                  <div className="mini-graph-footer">
                    <span>
                      <i className="status-dot" />{" "}
                      {messageCount
                        ? "Last message simulated"
                        : "Waiting for first message"}
                    </span>
                    <button
                      onClick={() => {
                        setMessageCount((v) => v + 1);
                        if (
                          !addXpOnce(
                            "ros-visualizer:first-message",
                            5,
                            "First message simulated · +5 XP",
                          )
                        )
                          notify("Message simulated");
                      }}
                    >
                      <Play size={13} /> Publish
                    </button>
                  </div>
                </article>
              </div>
              <div className="section-heading">
                <div>
                  <span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span>
                  <h2>Featured lessons</h2>
                </div>
                <span className="muted">{completed.length} completed</span>
              </div>
              <div className="lesson-cards">
                {lessons.slice(0, 4).map((l) => (
                  <LessonCard
                    key={l.id}
                    lesson={l}
                    done={completed.includes(l.id)}
                    onOpen={openLesson}
                  />
                ))}
              </div>
              <div className="section-heading">
                <div>
                  <span className="eyebrow">PRACTICE TO MASTER</span>
                  <h2>Lesson knowledge checks</h2>
                </div>
                <button className="text-button" onClick={() => go("games")}>
                  All challenges <ArrowRight size={15} />
                </button>
              </div>
              <div className="challenge-cards">
                {lessons.slice(0, 3).map((l) => (
                  <button
                    className="challenge-card"
                    key={l.id}
                    onClick={() => openLesson(l)}
                  >
                    <span>{l.icon}</span>
                    <div>
                      <b>{l.title}</b>
                      <small>{l.quiz}</small>
                    </div>
                    <ChevronRight size={17} />
                  </button>
                ))}
              </div>
            </>
          )}
          {selected && <LessonJournal
            key={selected.id}
            lesson={selected}
            completed={completed}
            study={study}
            storageError={storageError}
            onNoteChange={setNote}
            onToggleBookmark={toggleBookmark}
            onToggleCheckpoint={toggleCheckpoint}
            onOpenLesson={openLesson}
          />}
          </Suspense>
          <footer className="footer">
            <span>ROS ACADEMY</span>
            <button className="release-link" onClick={() => navigate({ page: "release" })}>Offline &amp; backup</button>
            <span>ROS 2 Humble · Ubuntu 22.04 learning track</span>
            <span>
              Concept simulations are illustrative, not a live ROS runtime.
            </span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
    </div>
  );
}
export default App;
