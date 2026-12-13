/**
 * Safe localStorage wrapper
 * Returns null if localStorage is unavailable
 */

const PREFIX = 'mathmate.'

export function get(key) {
  try {
    const value = localStorage.getItem(PREFIX + key)
    if (value === null) return null
    return JSON.parse(value)
  } catch {
    return null
  }
}

export function set(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(PREFIX + key)
    return true
  } catch {
    return false
  }
}

export function isAvailable() {
  try {
    const test = '__storage_test__'
    localStorage.setItem(test, test)
    localStorage.removeItem(test)
    return true
  } catch {
    return false
  }
}
