// localStorage that has been proven writable, or null when it is blocked (private mode, policy).
export function safeStorage() {
  try {
    const s = globalThis.localStorage
    const probe = '__ccg_probe__'
    s.setItem(probe, '1')
    s.removeItem(probe)
    return s
  } catch {
    return null
  }
}
