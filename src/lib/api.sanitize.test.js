import { describe, expect, it } from 'vitest'
import { sanitizePublicError } from './api'

const DUMP =
  'Groq request failed: 429 {"error":{"message":"Request too large for model `qwen/qwen3.8-27b` in organization `org_01m7kmxh03e3v9jdx6rqf4gce6` service tier `on_demand` on output tokens per minute (OTPM): Limit 1000, Requested 1287.","type":"tokens","code":"rate_limit_exceeded"}}'

describe('sanitizePublicError', () => {
  it('replaces Groq OTPM dumps with a busy message', () => {
    const out = sanitizePublicError(DUMP)
    expect(out).toBe('The tutor is busy. Wait a moment and try again.')
    expect(out).not.toMatch(/groq|qwen|OTPM|org_01|429/i)
    expect(out).not.toContain('{')
  })

  it('replaces other provider JSON with a generic line', () => {
    const out = sanitizePublicError('Groq request failed: 500 {"error":{"message":"internal"}}')
    expect(out).toBe("The tutor couldn't complete that request. Please try again.")
    expect(out).not.toContain('{')
  })

  it('never renders [object Object] for object-shaped errors', () => {
    expect(sanitizePublicError({ message: 'Needs a message' })).toBe('Needs a message')
    expect(sanitizePublicError({ error: { message: 'Nested provider error' } })).toBe(
      'Nested provider error'
    )
    expect(sanitizePublicError({ error: {} })).not.toBe('[object Object]')
    expect(sanitizePublicError({ foo: 'bar' })).not.toBe('[object Object]')
  })

  it('keeps short student-safe messages', () => {
    expect(sanitizePublicError("Couldn't generate questions. Please try again.")).toBe(
      "Couldn't generate questions. Please try again."
    )
  })
})
