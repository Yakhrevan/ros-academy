import { useState } from 'react';
import { CheckCircle2, Play, Plug, RefreshCw, ShieldCheck, Terminal, UploadCloud, XCircle } from 'lucide-react';
import {
  execAgentCommand,
  fetchAgentHealth,
  syncAgentWorkspace,
  type AgentExecResponse,
  type AgentHealthResponse,
} from '../../features/runtime/ros2AgentClient';
import { DEFAULT_IDE_FILES } from '../../features/ide/workspaceTemplates';
import './nativeRuntime.css';

export default function NativeRuntimeView() {
  const [agentUrl, setAgentUrl] = useState('http://127.0.0.1:8765');
  const [token, setToken] = useState('');
  const [health, setHealth] = useState<AgentHealthResponse | null>(null);
  const [statusMsg, setStatusMsg] = useState('Not connected. Browser simulation remains active.');
  const [errorMsg, setErrorMsg] = useState('');
  const [execResult, setExecResult] = useState<AgentExecResponse | null>(null);
  const [busy, setBusy] = useState(false);

  const handleConnect = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      const h = await fetchAgentHealth(agentUrl, token);
      setHealth(h);
      setStatusMsg(`Connected to native agent (ROS_DISTRO=${h.rosDistro})`);
    } catch (err) {
      setHealth(null);
      setErrorMsg(err instanceof Error ? err.message : 'Connection failed');
      setStatusMsg('Disconnected');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncWorkspace = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await syncAgentWorkspace(
        agentUrl,
        token,
        DEFAULT_IDE_FILES.map((f) => ({ path: f.path, content: f.content })),
      );
      setStatusMsg(`Synced ${res.synced.length} package files to isolated workspace.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setBusy(false);
    }
  };

  const handleRunCommand = async (commandId: string) => {
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await execAgentCommand(agentUrl, token, commandId);
      setExecResult(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Execution failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="runtime-shell" aria-label="Native ROS 2 Runtime">
      <div className="page-heading">
        <span className="eyebrow">M16 · NATIVE ROS 2 RUNTIME · HUMBLE &amp; JAZZY AGENT</span>
        <h1>Native ROS 2 Execution Bridge</h1>
        <p>
          Connect to an isolated local ROS 2 Humble/Jazzy agent (<code>runtime/ros2_agent/agent.py</code> or Docker) to run real <code>colcon build</code>, <code>ros2</code> CLI discovery, and <code>check_urdf</code>. Tokens are kept in memory only.
        </p>
      </div>

      <div className="panel runtime-connect-panel">
        <div className="runtime-form-grid">
          <label>
            <span>Local Agent URL</span>
            <input type="url" value={agentUrl} onChange={(e) => setAgentUrl(e.target.value)} placeholder="http://127.0.0.1:8765" />
          </label>
          <label>
            <span>Bearer Token (optional, memory-only)</span>
            <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="ROS_ACADEMY_AGENT_TOKEN" />
          </label>
        </div>
        <div className="runtime-actions">
          <button type="button" className="button-primary" disabled={busy} onClick={handleConnect}>
            <Plug size={14} /> {health ? 'Reconnect Agent' : 'Connect to Agent'}
          </button>
          <button type="button" className="button-secondary" disabled={busy || !health} onClick={handleSyncWorkspace}>
            <UploadCloud size={14} /> Sync IDE Package
          </button>
        </div>
        <div className="runtime-status-row">
          <span className="runtime-badge" data-connected={Boolean(health)}>
            {health ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            {statusMsg}
          </span>
          {errorMsg && <span className="runtime-error">{errorMsg}</span>}
        </div>
      </div>

      <div className="runtime-grid">
        <article className="panel">
          <div className="panel-heading">
            <span className="step-number">01</span>
            <div>
              <h2>Detected Environment</h2>
              <p>Real host/container capabilities (never fabricated)</p>
            </div>
          </div>
          {health ? (
            <div className="runtime-caps">
              <div><span>ROS_DISTRO</span><b>{health.rosDistro}</b></div>
              <div><span>colcon</span><b>{health.tools.colcon ? 'available' : 'missing'}</b></div>
              <div><span>ros2 CLI</span><b>{health.tools.ros2 ? 'available' : 'missing'}</b></div>
              <div><span>check_urdf</span><b>{health.tools.check_urdf ? 'available' : 'missing'}</b></div>
              <div><span>Gazebo (gz/ign)</span><b>{health.tools.gz ? 'available' : 'missing'}</b></div>
              <div><span>RViz2</span><b>{health.tools.rviz2 ? 'available' : 'missing'}</b></div>
            </div>
          ) : (
            <p className="muted">
              Start the isolated agent locally with <code>python3 runtime/ros2_agent/agent.py</code> or <code>docker compose up</code> inside <code>runtime/ros2_agent/</code>, then click Connect.
            </p>
          )}
        </article>

        <article className="panel">
          <div className="panel-heading">
            <span className="step-number purple">02</span>
            <div>
              <h2>Allowlisted Execution</h2>
              <p>Shell-free subprocess execution in isolated workspace</p>
            </div>
          </div>
          <div className="runtime-cmd-buttons">
            {[
              ['colcon_build', 'colcon build --symlink-install'],
              ['colcon_test', 'colcon test'],
              ['ros2_node_list', 'ros2 node list'],
              ['ros2_topic_list', 'ros2 topic list'],
              ['ros2_doctor', 'ros2 doctor --report'],
              ['check_urdf', 'check_urdf'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="button-secondary"
                disabled={busy || !health}
                onClick={() => handleRunCommand(id)}
              >
                <Play size={13} /> <code>{label}</code>
              </button>
            ))}
          </div>
          <p className="runtime-security-note">
            <ShieldCheck size={14} /> Path traversal and arbitrary shell commands are blocked at the agent boundary.
          </p>
        </article>
      </div>

      <article className="panel runtime-output-panel">
        <div className="panel-heading">
          <span className="step-number">
            <Terminal size={15} />
          </span>
          <div>
            <h2>Native Runtime Output</h2>
            <p>
              {execResult
                ? `Exit code ${execResult.exitCode} · ${execResult.durationMs} ms · ROS_DISTRO=${execResult.rosDistro}`
                : 'No native command executed yet'}
            </p>
          </div>
          {execResult && (
            <button type="button" className="button-secondary" onClick={() => setExecResult(null)}>
              <RefreshCw size={13} /> Clear
            </button>
          )}
        </div>
        <pre className="runtime-console">
          {execResult
            ? `${execResult.stdout || '(no stdout)'}${execResult.stderr ? `\n--- STDERR ---\n${execResult.stderr}` : ''}`
            : 'Connect to the local ROS 2 agent and run an allowlisted command to inspect real stdout/stderr.'}
        </pre>
      </article>
    </section>
  );
}
