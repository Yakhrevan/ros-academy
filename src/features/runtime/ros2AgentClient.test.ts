import { describe, expect, it, vi } from 'vitest';
import {
  execAgentCommand,
  fetchAgentHealth,
  normalizeAgentUrl,
  syncAgentWorkspace,
} from './ros2AgentClient';

describe('M16 ROS 2 agent client', () => {
  it('validates and normalizes agent URLs', () => {
    expect(normalizeAgentUrl('http://127.0.0.1:8765/')).toBe('http://127.0.0.1:8765');
    expect(() => normalizeAgentUrl('ftp://127.0.0.1:8765')).toThrow();
  });

  it('sends bearer token on health, sync, and exec calls', async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      expect((init?.headers as Record<string, string>)['Authorization']).toBe('Bearer my-tok');
      if (url.endsWith('/health')) {
        return new Response(
          JSON.stringify({
            schemaVersion: '2.0.0',
            status: 'ok',
            rosDistro: 'humble',
            tools: { colcon: true, ros2: true, check_urdf: true, gz: false, rviz2: false },
            allowedCommands: ['colcon_build'],
            workspaceRoot: '/tmp/ws',
          }),
          { status: 200 },
        );
      }
      if (url.endsWith('/workspace/sync')) {
        return new Response(JSON.stringify({ synced: ['package.xml'] }), { status: 200 });
      }
      return new Response(
        JSON.stringify({ exitCode: 0, stdout: 'Summary: 1 package finished', stderr: '', durationMs: 420, rosDistro: 'humble' }),
        { status: 200 },
      );
    }) as unknown as typeof fetch;

    const health = await fetchAgentHealth('http://127.0.0.1:8765', 'my-tok', mockFetch);
    expect(health.rosDistro).toBe('humble');
    const sync = await syncAgentWorkspace('http://127.0.0.1:8765', 'my-tok', [{ path: 'package.xml', content: '<package/>' }], mockFetch);
    expect(sync.synced).toEqual(['package.xml']);
    const exec = await execAgentCommand('http://127.0.0.1:8765', 'my-tok', 'colcon_build', mockFetch);
    expect(exec.exitCode).toBe(0);
    expect(exec.stdout).toContain('1 package finished');
  });
});
