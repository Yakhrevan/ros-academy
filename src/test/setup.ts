// Ensure window.localStorage is always functional in jsdom even on Node 26+
// where --experimental-webstorage can leave window.localStorage undefined.
if (typeof window !== 'undefined' && (!window.localStorage || typeof window.localStorage.clear !== 'function')) {
  const stores = new WeakMap<Storage, Map<string, string>>();
  const getStore = (instance: Storage) => {
    let map = stores.get(instance);
    if (!map) {
      map = new Map<string, string>();
      stores.set(instance, map);
    }
    return map;
  };

  Object.defineProperties(Storage.prototype, {
    length: {
      get(this: Storage) {
        return getStore(this).size;
      },
      configurable: true,
    },
    clear: {
      value(this: Storage) {
        getStore(this).clear();
      },
      configurable: true,
      writable: true,
    },
    getItem: {
      value(this: Storage, key: string) {
        const map = getStore(this);
        return map.has(key) ? map.get(key)! : null;
      },
      configurable: true,
      writable: true,
    },
    key: {
      value(this: Storage, index: number) {
        return Array.from(getStore(this).keys())[index] ?? null;
      },
      configurable: true,
      writable: true,
    },
    removeItem: {
      value(this: Storage, key: string) {
        getStore(this).delete(key);
      },
      configurable: true,
      writable: true,
    },
    setItem: {
      value(this: Storage, key: string, value: string) {
        getStore(this).set(key, String(value));
      },
      configurable: true,
      writable: true,
    },
  });

  const memoryStorage = Object.create(Storage.prototype) as Storage;
  Object.defineProperty(window, 'localStorage', {
    value: memoryStorage,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'localStorage', {
    value: memoryStorage,
    configurable: true,
    writable: true,
  });
}

if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
  window.scrollTo = () => {};
}

