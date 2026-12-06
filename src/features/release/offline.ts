type OfflineStatus = 'preparing' | 'ready' | 'limited';
let state: OfflineStatus = 'preparing';
let registration: ServiceWorkerRegistration | undefined;
const listeners = new Set<() => void>();

function emit(next: OfflineStatus) {
  state = next;
  for (const notify of listeners) notify();
}

export function offlineSnapshot() {
  return { state, updateWaiting: Boolean(registration?.waiting) };
}

export function subscribeOffline(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}

export function activateOfflineUpdate() {
  if (!registration?.waiting || !navigator.serviceWorker.controller) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
  registration.waiting.postMessage('activate-release');
}

export async function registerOffline() {
  if (!import.meta.env.PROD || !window.isSecureContext || !('serviceWorker' in navigator)) {
    emit('limited');
    return;
  }
  try {
    registration = await navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js');
    const watch = () => {
      const worker = registration?.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !navigator.serviceWorker.controller) emit('limited');
        else emit(navigator.serviceWorker.controller ? 'ready' : 'preparing');
      });
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => emit('ready'));
    registration.addEventListener('updatefound', watch);
    watch();
    emit(navigator.serviceWorker.controller ? 'ready' : 'preparing');
  } catch {
    emit('limited');
  }
}
