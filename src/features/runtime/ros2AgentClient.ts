export interface AgentHealthResponse {
  readonly schemaVersion: string;
  readonly status: string;
  readonly rosDistro: 'humble' | 'jazzy' | 'none';
  readonly tools: {
    readonly colcon: boolean;
    readonly ros2: boolean;
    readonly check_urdf: boolean;
    readonly gz: boolean;
    readonly rviz2: boolean;
  };
  readonly allowedCommands: readonly string[];
  readonly workspaceRoot: string;
}

export interface AgentExecResponse {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
  readonly durationMs: number;
  readonly rosDistro: string;
}

export function normalizeAgentUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Agent URL must use http:// or https://');
  }
  return parsed.origin;
}

function buildHeaders(token: string, json = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (json) headers['Content-Type'] = 'application/json';
  if (token.trim()) headers['Authorization'] = `Bearer ${token.trim()}`;
  return headers;
}

export async function fetchAgentHealth(
  agentUrl: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<AgentHealthResponse> {
  const base = normalizeAgentUrl(agentUrl);
  const res = await fetchImpl(`${base}/health`, {
    method: 'GET',
    headers: buildHeaders(token),
  });
  if (!res.ok) {
    throw new Error(`Agent health check failed (HTTP ${res.status})`);
  }
  return (await res.json()) as AgentHealthResponse;
}

export async function syncAgentWorkspace(
  agentUrl: string,
  token: string,
  files: readonly { path: string; content: string }[],
  fetchImpl: typeof fetch = fetch,
): Promise<{ synced: string[] }> {
  const base = normalizeAgentUrl(agentUrl);
  const res = await fetchImpl(`${base}/workspace/sync`, {
    method: 'POST',
    headers: buildHeaders(token, true),
    body: JSON.stringify({ files }),
  });
  if (!res.ok) {
    throw new Error(`Workspace sync failed (HTTP ${res.status})`);
  }
  return (await res.json()) as { synced: string[] };
}

export async function execAgentCommand(
  agentUrl: string,
  token: string,
  commandId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<AgentExecResponse> {
  const base = normalizeAgentUrl(agentUrl);
  const res = await fetchImpl(`${base}/exec`, {
    method: 'POST',
    headers: buildHeaders(token, true),
    body: JSON.stringify({ commandId }),
  });
  if (!res.ok) {
    throw new Error(`Agent command failed (HTTP ${res.status})`);
  }
  return (await res.json()) as AgentExecResponse;
}
