import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  FolderOpen,
  Play,
  Plus,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { DEFAULT_IDE_FILES, type IdeFile, type IdeLanguage } from '../../features/ide/workspaceTemplates';
import { validateIdeWorkspace } from '../../features/ide/ideValidator';
import './engineeringIde.css';

const IDE_STORAGE_KEY = 'ros-academy:ide-workspace-v1';

function detectLanguage(path: string): IdeLanguage {
  if (path.endsWith('.cpp') || path.endsWith('.hpp') || path.endsWith('.h')) return 'cpp';
  if (path.endsWith('.py')) return 'python';
  if (path.endsWith('.yaml') || path.endsWith('.yml')) return 'yaml';
  if (path.endsWith('CMakeLists.txt') || path.endsWith('.cmake')) return 'cmake';
  return 'xml';
}

function loadSavedFiles(): IdeFile[] {
  try {
    const raw = window.localStorage.getItem(IDE_STORAGE_KEY);
    if (!raw) return [...DEFAULT_IDE_FILES];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [...DEFAULT_IDE_FILES];
    const valid = parsed.filter(
      (item): item is IdeFile =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as IdeFile).path === 'string' &&
        typeof (item as IdeFile).content === 'string',
    );
    return valid.length > 0 ? valid : [...DEFAULT_IDE_FILES];
  } catch {
    return [...DEFAULT_IDE_FILES];
  }
}

export default function EngineeringIdeView() {
  const [files, setFiles] = useState<IdeFile[]>(loadSavedFiles);
  const [activePath, setActivePath] = useState<string>(files[0]?.path ?? 'package.xml');
  const [newFileName, setNewFileName] = useState('');
  const [checkResult, setCheckResult] = useState(() => validateIdeWorkspace(loadSavedFiles()));

  const activeFile = useMemo(
    () => files.find((f) => f.path === activePath) ?? files[0],
    [files, activePath],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(IDE_STORAGE_KEY, JSON.stringify(files));
    } catch {
      // Ignore storage quota errors in restricted browsers.
    }
  }, [files]);

  const updateActiveContent = (nextContent: string) => {
    if (!activeFile) return;
    setFiles((prev) =>
      prev.map((f) => (f.path === activeFile.path ? { ...f, content: nextContent } : f)),
    );
  };

  const handleRunStaticCheck = () => {
    setCheckResult(validateIdeWorkspace(files));
  };

  const handleCreateFile = () => {
    const trimmed = newFileName.trim().replace(/^\/+/, '');
    if (!trimmed || files.some((f) => f.path === trimmed)) return;
    const created: IdeFile = {
      path: trimmed,
      language: detectLanguage(trimmed),
      content: `# ${trimmed}\n`,
    };
    setFiles((prev) => [...prev, created]);
    setActivePath(trimmed);
    setNewFileName('');
  };

  const handleResetWorkspace = () => {
    const reset = [...DEFAULT_IDE_FILES];
    setFiles(reset);
    setActivePath(reset[0].path);
    setCheckResult(validateIdeWorkspace(reset));
  };

  const handleExportManifest = () => {
    const blob = new Blob([JSON.stringify({ schema: 'ros-academy-ide-v1', files }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'diff_drive_controller_workspace.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const lineCount = activeFile ? activeFile.content.split('\n').length : 1;

  return (
    <section className="ide-shell" aria-label="ROS 2 Engineering IDE">
      <div className="page-heading">
        <span className="eyebrow">M15 · ENGINEERING IDE · BROWSER STATIC ANALYSIS</span>
        <h1>ROS 2 Package &amp; Code Studio</h1>
        <p>
          Author C++ (<code>rclcpp</code>), Python (<code>rclpy</code>), launch files, and URDF/Xacro packages with static manifest/CMake/URDF validation. Native <code>colcon build</code> requires a connected ROS 2 Humble/Jazzy agent.
        </p>
      </div>

      <div className="ide-toolbar">
        <div className="ide-toolbar-left">
          <span className="ide-tier-badge">Tier: Browser Static Analysis</span>
          <span className="ide-status-pill" data-passed={checkResult.passed}>
            {checkResult.passed ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
            {checkResult.summary}
          </span>
        </div>
        <div className="ide-toolbar-actions">
          <button type="button" className="button-primary" onClick={handleRunStaticCheck}>
            <Play size={14} /> Run Static Check
          </button>
          <button type="button" className="button-secondary" onClick={handleExportManifest}>
            <Download size={14} /> Export Workspace
          </button>
          <button type="button" className="button-secondary" onClick={handleResetWorkspace}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      <div className="ide-grid">
        <aside className="panel ide-explorer" aria-label="Workspace files">
          <div className="ide-pane-header">
            <FolderOpen size={14} />
            <strong>diff_drive_controller</strong>
          </div>
          <ul className="ide-file-list">
            {files.map((file) => (
              <li key={file.path}>
                <button
                  type="button"
                  className={file.path === activeFile?.path ? 'active' : ''}
                  onClick={() => setActivePath(file.path)}
                >
                  <FileCode2 size={14} />
                  <span>{file.path}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="ide-new-file">
            <input
              type="text"
              aria-label="New file path"
              placeholder="src/helper.hpp"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFile();
              }}
            />
            <button type="button" className="button-secondary" aria-label="Add file" onClick={handleCreateFile}>
              <Plus size={14} />
            </button>
          </div>
        </aside>

        <div className="panel ide-editor-pane">
          <div className="ide-pane-header">
            <code>{activeFile?.path}</code>
            <span className="ide-lang-tag">{activeFile?.language.toUpperCase()} · {lineCount} lines</span>
          </div>
          <div className="ide-editor-wrap">
            <div className="ide-gutter" aria-hidden="true">
              {Array.from({ length: lineCount }, (_, i) => (
                <span key={i + 1}>{i + 1}</span>
              ))}
            </div>
            <textarea
              className="ide-textarea"
              aria-label={`Code editor for ${activeFile?.path ?? 'file'}`}
              spellCheck={false}
              value={activeFile?.content ?? ''}
              onChange={(e) => updateActiveContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const target = e.currentTarget;
                  const start = target.selectionStart;
                  const end = target.selectionEnd;
                  const next = target.value.slice(0, start) + '  ' + target.value.slice(end);
                  updateActiveContent(next);
                  requestAnimationFrame(() => {
                    target.selectionStart = target.selectionEnd = start + 2;
                  });
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="ide-bottom-grid">
        <article className="panel ide-console">
          <div className="ide-pane-header">
            <Terminal size={14} />
            <strong>Static Build &amp; Linter Output</strong>
          </div>
          <pre className="ide-log">{checkResult.logLines.join('\n')}</pre>
        </article>

        <article className="panel ide-diagnostics">
          <div className="ide-pane-header">
            <AlertTriangle size={14} />
            <strong>Diagnostics ({checkResult.diagnostics.length})</strong>
          </div>
          {checkResult.diagnostics.length === 0 ? (
            <p className="muted">No errors or warnings detected in static analysis.</p>
          ) : (
            <ul className="ide-diag-list">
              {checkResult.diagnostics.map((d, idx) => (
                <li key={`${d.file}-${d.line}-${idx}`} className={d.severity}>
                  <button type="button" onClick={() => setActivePath(d.file)}>
                    <code>{d.file}:{d.line}</code> — {d.message}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}
