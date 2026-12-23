import { reactive, watch } from 'vue'
import { parseChoices } from '../domain/starterKit.js'
import { safeStorage } from './safeStorage.js'

export const STARTER_KEY = 'ccg:starter:v1'

export function loadChoices(storage) {
  try {
    return parseChoices(JSON.parse(storage?.getItem(STARTER_KEY) ?? 'null'))
  } catch {
    return parseChoices(null)
  }
}

// Form state for the starter kit, kept across reloads in this browser.
export function useStarterChoices(storage = safeStorage()) {
  const choices = reactive(loadChoices(storage))
  watch(choices, (value) => {
    try {
      storage?.setItem(STARTER_KEY, JSON.stringify(value))
    } catch {
      /* quota: the form still works for this visit */
    }
  })
  return choices
}
