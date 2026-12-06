import { describe, expect, it } from 'vitest';
import { applyRestore, captureBackup, decryptBackup, encryptBackup, previewRestore } from './backup';

const pass = 'fixture only, never use in production';
const progress = 'ros-academy:dashboard-progress';
const position = 'ros-academy:lesson-position:linux-files';
const note = 'ros-academy:study-v1';
const json = JSON.stringify;
const initial = { xp: 24, completed: ['linux-files'], lastLessonId: 'linux-files' };
function memory(values: Record<string, string> = {}) {
  const data = new Map(Object.entries(values));
  return {
    get length() { return data.size; },
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
}

describe('encrypted learning backup', () => {
  it('round-trips learning data with randomized encryption and omits other keys and draft text', async () => {
    const entries = captureBackup(memory({
      [progress]: json(initial),
      [position]: json({ stepIndex: 1, activeStage: 'watch', cwd: '/home/student', input: 'do not export raw terminal input' }),
      [note]: json({ 'linux-files': { note: 'A private learner note', bookmarked: true, checkpoints: ['practice'] } }),
      unrelated: 'not in scope',
      'ros-academy:arbitrary': '{"secret":true}',
    }));
    expect(entries).toHaveLength(3);
    expect(entries.find(([key]) => key === position)?.[1]).not.toContain('input');
    const first = await encryptBackup(entries, pass);
    const second = await encryptBackup(entries, pass);
    expect(first).not.toContain('A private learner note');
    expect(first).not.toBe(second);
    expect(await decryptBackup(first, pass)).toEqual(entries);
  });

  it('rejects wrong credentials, tampering, unsupported versions and invalid storage shapes', async () => {
    const text = await encryptBackup(captureBackup(memory({ [progress]: json(initial) })), pass);
    await expect(decryptBackup(text, 'a different passphrase')).rejects.toThrow('Cannot unlock backup');
    const envelope = JSON.parse(text);
    envelope.body = (envelope.body[0] === 'A' ? 'B' : 'A') + envelope.body.slice(1);
    await expect(decryptBackup(json(envelope), pass)).rejects.toThrow('Cannot unlock backup');
    await expect(decryptBackup(json({ ...envelope, version: 2 }), pass)).rejects.toThrow('Unrecognized');
    await expect(encryptBackup([['some-other-key', '1']], pass)).rejects.toThrow('unexpected');
    await expect(encryptBackup([[note, '{"__proto__":{"note":"x"}}']], pass)).rejects.toThrow('identifier');
  });

  it('keeps preview read-only and refuses to overwrite records changed since preview', () => {
    const target = memory({ unrelated: 'untouched', [progress]: json(initial) });
    const replacement = memory({ [progress]: json({ ...initial, xp: 45 }) });
    const plan = previewRestore(target, captureBackup(replacement));
    expect(target.getItem(progress)).toBe(json(initial));
    target.setItem(progress, json({ ...initial, xp: 90 }));
    expect(() => applyRestore(target, plan)).toThrow('changed after preview');
    expect(JSON.parse(target.getItem(progress)!).xp).toBe(90);
    applyRestore(target, previewRestore(target, captureBackup(replacement)));
    expect(JSON.parse(target.getItem(progress)!).xp).toBe(45);
    expect(target.getItem('unrelated')).toBe('untouched');
  });

  it('rolls back earlier writes if a later write fails', () => {
    const target = memory({ [progress]: json(initial) });
    const replacement = memory({ [progress]: json({ ...initial, xp: 45 }), [position]: json({ stepIndex: 2, activeStage: 'practice', cwd: '/home/student' }) });
    const plan = previewRestore(target, captureBackup(replacement));
    const set = target.setItem;
    target.setItem = (key, value) => { if (key === position) throw Error('quota'); set(key, value); };
    expect(() => applyRestore(target, plan)).toThrow('Previous entries were restored.');
    expect(target.getItem(progress)).toBe(json(initial));
    expect(target.getItem(position)).toBeNull();
  });
});
