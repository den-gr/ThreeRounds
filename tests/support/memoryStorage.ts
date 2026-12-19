// Test helper: an in-memory stand-in for the browser's localStorage, since tests run in Node.
// Use with vi.stubGlobal('localStorage', createMemoryStorage()).
export function createMemoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key)
    },
    setItem: (key, value) => {
      data.set(key, String(value))
    },
  }
}

/** A localStorage that refuses everything, like a blocked or full storage. */
export function createBrokenStorage(): Storage {
  const fail = () => {
    throw new Error('storage blocked')
  }
  return { length: 0, clear: fail, getItem: fail, key: fail, removeItem: fail, setItem: fail }
}
