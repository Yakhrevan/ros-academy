const MAX_PAYLOAD = 2 * 1024 * 1024;
export const MAX_BACKUP_FILE = 3 * 1024 * 1024;
const MAX_RECORDS = 500;
const ITERATIONS = 600_000;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const aad = encoder.encode('ros-academy-backup/v1/pbkdf2-sha256/aes-256-gcm');
const id = /^[a-zA-Z0-9_:+.-]{1,100}$/;
const reserved = new Set(['__proto__', 'constructor', 'prototype']);
const safeId = (x: unknown): x is string => typeof x === 'string' && id.test(x) && !reserved.has(x);
const rec = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);
const uint = (x: unknown, max = Number.MAX_SAFE_INTEGER): x is number => Number.isSafeInteger(x) && Number(x) >= 0 && Number(x) <= max;
const bool = (x: unknown): x is boolean => typeof x === 'boolean';
const boundedText = (x: unknown, n: number): x is string => typeof x === 'string' && x.length <= n;
const ids = (x: unknown): x is string[] => Array.isArray(x) && x.length <= MAX_RECORDS && x.every(safeId);
const namespace = 'ros-academy:';
type KeyStore = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;
export type Entry = [key: string, value: string];
type Payload = { version: 1; entries: Entry[] };
type Envelope = { type: 'ros-academy-encrypted-backup'; version: 1; salt: string; iv: string; body: string };

function mapOf(value: unknown, parse: (x: unknown) => unknown) {
  if (!rec(value) || Object.keys(value).length > MAX_RECORDS) throw new Error('Unsupported progress map.');
  const result: Record<string, unknown> = Object.create(null);
  for (const [key, item] of Object.entries(value)) {
    if (!safeId(key)) throw new Error('Unsupported progress identifier.');
    result[key] = parse(item);
  }
  return result;
}

function parseHistory(value: unknown, coach: boolean) {
  if (!rec(value) || value.version !== 1) throw new Error('Unsupported history version.');
  if (coach) {
    if (!safeId(value.goal) || !Array.isArray(value.results) || value.results.length > 200) throw new Error('Invalid coaching history.');
    const results = value.results.map(item => {
      if (!rec(item) || !safeId(item.caseId) || !uint(item.choice, 2) || !bool(item.hinted) || !uint(item.at)) throw new Error('Invalid coaching result.');
      return { caseId: item.caseId, choice: item.choice, hinted: item.hinted, at: item.at };
    });
    return { version: 1, goal: value.goal, results };
  }
  if (!Array.isArray(value.attempts) || value.attempts.length > 400) throw new Error('Invalid assessment history.');
  const attempts = value.attempts.map(item => {
    if (!rec(item) || !safeId(item.id) || !safeId(item.targetId) || !safeId(item.checkId) ||
        (item.kind !== 'lesson' && item.kind !== 'challenge') || !(item.choice === null || uint(item.choice, 30)) ||
        !bool(item.correct) || !uint(item.at)) throw new Error('Invalid assessment result.');
    return { id: item.id, targetId: item.targetId, checkId: item.checkId, kind: item.kind, choice: item.choice, correct: item.correct, at: item.at };
  });
  return { version: 1, attempts };
}

function isBackupKey(key: string) {
  if (!key.startsWith(namespace)) return false;
  const name = key.slice(namespace.length);
  if (['xp-awards', 'dashboard-progress', 'lesson-activity', 'completed-challenges', 'study-v1', 'assessment-v1',
    'project-step-checks', 'coach-v1'].includes(name)) return true;
  const [prefix, lesson, ...rest] = name.split(':');
  return !rest.length && safeId(lesson) && ['lesson-position', 'session-start', 'completed-commands', 'passed-checks'].includes(prefix);
}

function sanitize(key: string, raw: string): string {
  const name = key.slice(namespace.length);
  const value: unknown = JSON.parse(raw);
  const asIds = (x: unknown) => {
    if (!ids(x)) throw new Error('Invalid progress list.');
    return x;
  };
  if (name === 'dashboard-progress' && rec(value) && ids(value.completed) && (value.lastLessonId === '' || safeId(value.lastLessonId)) && uint(value.xp)) {
    return JSON.stringify({ completed: value.completed, xp: value.xp, lastLessonId: value.lastLessonId });
  }
  if (name === 'lesson-activity') return JSON.stringify(mapOf(value, item => {
    if (!rec(item) || !ids(item.practised) || !ids(item.passedChecks)) throw new Error('Invalid lesson activity.');
    return { practised: item.practised, passedChecks: item.passedChecks };
  }));
  if (name === 'project-step-checks') return JSON.stringify(mapOf(value, asIds));
  if (name === 'study-v1') return JSON.stringify(mapOf(value, item => {
    if (!rec(item) || !boundedText(item.note, 3000) || !bool(item.bookmarked) || !ids(item.checkpoints) ||
      item.checkpoints.some(check => !['understand', 'practice', 'reflect'].includes(check))) throw new Error('Invalid study record.');
    return { note: item.note, bookmarked: item.bookmarked, checkpoints: item.checkpoints };
  }));
  if (name === 'assessment-v1' || name === 'coach-v1') return JSON.stringify(parseHistory(value, name === 'coach-v1'));
  if (name === 'xp-awards' || name === 'completed-challenges' || name.startsWith('completed-commands:') || name.startsWith('passed-checks:')) return JSON.stringify(asIds(value));
  if (name.startsWith('lesson-position:') && rec(value) && uint(value.stepIndex, 10000) &&
    boundedText(value.cwd, 512) && value.cwd.startsWith('/') && !/[\u0000-\u001f]/.test(value.cwd) && ['learn', 'watch', 'practice', 'check'].some(stage => stage === value.activeStage)) {
    return JSON.stringify({ stepIndex: value.stepIndex, activeStage: value.activeStage, cwd: value.cwd });
  }
  if (name.startsWith('session-start:') && uint(value)) return String(value);
  throw new Error('Invalid learning progress format.');
}

function normalizeEntries(entries: unknown): Entry[] {
  if (!Array.isArray(entries) || entries.length > MAX_RECORDS) throw new Error('Invalid backup record list.');
  const seen = new Set<string>();
  let size = 0;
  return entries.map(item => {
    if (!Array.isArray(item) || item.length !== 2 || typeof item[0] !== 'string' ||
        !isBackupKey(item[0]) || seen.has(item[0]) || !boundedText(item[1], MAX_PAYLOAD)) throw new Error('Invalid or unexpected backup record.');
    const [key, value] = item as Entry;
    seen.add(key);
    size += encoder.encode(value).length + key.length;
    if (size > MAX_PAYLOAD) throw new Error('Backup exceeds the allowed size.');
    return [key, sanitize(key, value)];
  });
}

export function captureBackup(storage: KeyStore) {
  const raw: Entry[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key || !isBackupKey(key)) continue;
    const value = storage.getItem(key);
    if (value !== null) raw.push([key, value]);
  }
  return normalizeEntries(raw.sort(([a], [b]) => a.localeCompare(b)));
}

function b64(bytes: Uint8Array) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}

function unb64(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text), c => c.charCodeAt(0));
}

async function derive(passphrase: string, salt: Uint8Array<ArrayBuffer>) {
  if (passphrase.length < 12 || passphrase.length > 256) throw new Error('Use a passphrase of 12 to 256 characters.');
  if (!globalThis.crypto?.subtle) throw new Error('Encrypted backups require a secure browser context.');
  const material = await crypto.subtle.importKey('raw', encoder.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function encryptBackup(entries: readonly Entry[], passphrase: string) {
  const plain = encoder.encode(JSON.stringify({ version: 1, entries: normalizeEntries(entries) } satisfies Payload));
  if (plain.byteLength > MAX_PAYLOAD) throw new Error('Backup exceeds the allowed size.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(passphrase, salt);
  const body = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, key, plain);
  return JSON.stringify({ type: 'ros-academy-encrypted-backup', version: 1, salt: b64(salt), iv: b64(iv), body: b64(new Uint8Array(body)) } satisfies Envelope);
}

export async function decryptBackup(text: string, passphrase: string): Promise<Entry[]> {
  if (text.length > MAX_BACKUP_FILE) throw new Error('Backup file is too large.');
  const packed: unknown = JSON.parse(text);
  if (!rec(packed) || packed.type !== 'ros-academy-encrypted-backup' || packed.version !== 1 ||
    !boundedText(packed.salt, 24) || !boundedText(packed.iv, 16) || !boundedText(packed.body, MAX_BACKUP_FILE)) {
    throw new Error('Unrecognized encrypted backup format.');
  }
  const salt = unb64(packed.salt);
  const iv = unb64(packed.iv);
  const body = unb64(packed.body);
  if (salt.length !== 16 || iv.length !== 12 || body.length <= 16 || body.length > MAX_PAYLOAD + 16) throw new Error('Invalid backup envelope.');
  const key = await derive(passphrase, salt);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: aad }, key, body)
    .catch(() => { throw new Error('Cannot unlock backup: incorrect passphrase or file changed.'); });
  const decoded: unknown = JSON.parse(decoder.decode(plain));
  if (!rec(decoded) || decoded.version !== 1) throw new Error('Unsupported progress data version.');
  return normalizeEntries(decoded.entries);
}

export function previewRestore(storage: KeyStore, entries: Entry[]) {
  return normalizeEntries(entries).map(([key, value]) => ({ key, value, previous: storage.getItem(key) }));
}

export function applyRestore(storage: KeyStore, preview: ReturnType<typeof previewRestore>) {
  const safe = normalizeEntries(preview.map(({ key, value }) => [key, value]));
  if (preview.some(({ key, previous }) => storage.getItem(key) !== previous)) throw new Error('Progress changed after preview. Reopen the backup and try again.');
  const written: typeof preview = [];
  try {
    for (const [index, [key, value]] of safe.entries()) {
      if (preview[index].previous === value) continue;
      storage.setItem(key, value);
      written.push(preview[index]);
    }
  } catch {
    let rolledBack = true;
    for (const { key, previous } of written.reverse()) {
      try {
        if (previous === null) storage.removeItem(key);
        else storage.setItem(key, previous);
      } catch { rolledBack = false; }
    }
    throw new Error(rolledBack ? 'Restore could not be saved. Previous entries were restored.' : 'Browser storage failed during rollback. Keep the encrypted backup and retry when storage is available.');
  }
}
