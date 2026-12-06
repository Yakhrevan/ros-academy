import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { applyRestore, captureBackup, decryptBackup, encryptBackup, MAX_BACKUP_FILE, previewRestore } from './backup';
import { activateOfflineUpdate, offlineSnapshot, subscribeOffline } from './offline';

const explainError = (error: unknown) => error instanceof Error ? error.message : 'This operation failed. No progress was intentionally removed.';

export default function ReleaseSettings() {
  const [offline, setOffline] = useState(offlineSnapshot);
  const [exportPass, setExportPass] = useState('');
  const [importPass, setImportPass] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ReturnType<typeof previewRestore> | null>(null);
  const [approved, setApproved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const refresh = () => setOffline(offlineSnapshot());
    const unsubscribe = subscribeOffline(refresh);
    refresh();
    return unsubscribe;
  }, []);

  async function download(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage('');
    try {
      const entries = captureBackup(window.localStorage);
      const data = await encryptBackup(entries, exportPass);
      const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ros-academy-' + new Date().toISOString().slice(0, 10) + '.rosbackup';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setExportPass('');
      setMessage(`Encrypted backup downloaded with ${entries.length} learning records.`);
    } catch (error) { setMessage(explainError(error)); }
    finally { setBusy(false); }
  }

  async function unlock(event: FormEvent) {
    event.preventDefault();
    setPreview(null); setApproved(false); setMessage('');
    if (!file) { setMessage('Choose an encrypted backup file.'); return; }
    if (file.size > MAX_BACKUP_FILE) { setMessage('Backup file exceeds 3 MiB.'); return; }
    setBusy(true);
    try {
      const entries = await decryptBackup(await file.text(), importPass);
      setPreview(previewRestore(window.localStorage, entries));
      setImportPass('');
      setMessage('Preview ready. Nothing has been changed.');
    } catch (error) { setMessage(explainError(error)); }
    finally { setBusy(false); }
  }

  function restore() {
    if (!preview || !approved) return;
    try {
      applyRestore(window.localStorage, preview);
      window.location.reload();
    } catch (error) {
      setMessage(explainError(error)); setPreview(null); setApproved(false);
    }
  }

  return <section className="release-settings" aria-labelledby="release-title">
    <header className="release-hero"><span className="eyebrow">M10 · LOCAL LEARNING</span>
      <h1 id="release-title">Offline & backup</h1>
      <p>Keep studying without a connection and move your progress with an encrypted file you control.</p>
    </header>
    <article className="panel">
      <h2>Offline learning</h2>
      <p role="status">{offline.state === 'ready' ? 'Offline learning is ready on this browser.' : offline.state === 'limited' ? 'Offline preparation is unavailable in this browser or build.' : 'Preparing the offline copy. Keep this tab online until it is ready.'}</p>
      <p>After setup, lessons, quizzes, project checklists and simulations are available offline. External documentation links still need a connection. Clearing site data also removes the offline copy.</p>
      <p>To install, use your browser’s install or Add to Home Screen option when available.</p>
      {offline.updateWaiting && <button className="button-primary" onClick={activateOfflineUpdate}>Apply available update and reload</button>}
    </article>
    <div className="release-columns">
      <article className="panel">
        <h2>Download encrypted backup</h2>
        <p>Includes progress, XP, notes, assessments, saved lesson position and project checklists. Draft terminal text is not included. Keep your passphrase separately; it cannot be recovered.</p>
        <form onSubmit={download}>
          <label htmlFor="backup-passphrase">New backup passphrase</label>
          <input id="backup-passphrase" type="password" autoComplete="new-password" required minLength={12} maxLength={256} value={exportPass} disabled={busy} onChange={event => setExportPass(event.target.value)}/>
          <p>Use a unique passphrase of at least 12 characters.</p>
          <button type="submit" className="button-primary" disabled={busy}>Download encrypted backup</button>
        </form>
      </article>
      <article className="panel">
        <h2>Restore existing backup</h2>
        <p>Close other Academy tabs and download a backup of your current progress first. Restore replaces only the records listed in the preview; it does not merge their contents.</p>
        <form onSubmit={unlock}>
          <label htmlFor="restore-file">Encrypted backup file</label>
          <input id="restore-file" type="file" accept=".rosbackup,application/json" disabled={busy} onChange={event => { setFile(event.target.files?.[0] ?? null); setPreview(null); setApproved(false); }}/>
          <label htmlFor="restore-passphrase">Backup passphrase</label>
          <input id="restore-passphrase" type="password" autoComplete="off" required minLength={12} maxLength={256} disabled={busy} value={importPass} onChange={event => { setImportPass(event.target.value); setPreview(null); setApproved(false); }}/>
          <button type="submit" className="button-secondary" disabled={busy}>Preview restore</button>
        </form>
        {preview && <section className="release-preview" aria-labelledby="restore-preview-title">
          <h3 id="restore-preview-title">Restore preview</h3>
          <p>{preview.length} records: {preview.filter(row => row.previous === null).length} new, {preview.filter(row => row.previous !== null && row.previous !== row.value).length} replacements.</p>
          <details><summary>View record types</summary><ul>{preview.map(row => <li key={row.key}>{row.key.slice('ros-academy:'.length)} ({row.previous === null ? 'new' : row.previous === row.value ? 'unchanged' : 'replace'})</li>)}</ul></details>
          {!!preview.length && <>
            <label className="restore-confirm"><input type="checkbox" checked={approved} onChange={event => setApproved(event.target.checked)}/> Replace the listed records and reload.</label>
            <button className="button-primary" disabled={!approved || busy} onClick={restore}>Restore records</button>
          </>}
          <button className="button-secondary" onClick={() => { setPreview(null); setApproved(false); setMessage('Preview discarded. Nothing changed.'); }}>Cancel preview</button>
        </section>}
      </article>
    </div>
    <p className="release-message" role="status">{message}</p>
  </section>;
}
