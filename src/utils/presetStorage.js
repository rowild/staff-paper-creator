const DB_NAME = 'paper-formats-vexflow'
const DB_VERSION = 1
const STORE_NAME = 'staff-paper-presets'

function openDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB is not available in this browser.'))
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error || new Error('Failed to open preset database.'))
    request.onsuccess = () => resolve(request.result)

    request.onupgradeneeded = () => {
      const db = request.result

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('name', 'name', { unique: false })
        store.createIndex('updatedAt', 'updatedAt', { unique: false })
      }
    }
  })
}

function cloneSerializable(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value)
  }

  return JSON.parse(JSON.stringify(value))
}

export async function saveStaffPaperPreset(name, data) {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const timestamp = new Date().toISOString()
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const payload = {
      id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      name: name.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      data: cloneSerializable(data),
    }

    transaction.oncomplete = () => resolve(payload)
    transaction.onerror = () => reject(transaction.error || new Error('Failed to save preset.'))
    transaction.onabort = () => reject(transaction.error || new Error('Preset save was aborted.'))

    store.add(payload)
  }).finally(() => {
    db.close()
  })
}

export async function listStaffPaperPresets() {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.getAll()

    request.onerror = () => reject(request.error || new Error('Failed to load presets.'))
    request.onsuccess = () => {
      const results = [...(request.result || [])].sort((a, b) =>
        String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))
      )
      resolve(results)
    }
  }).finally(() => {
    db.close()
  })
}
