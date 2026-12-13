/**
 * When to offer Practice this / Explain again / Another example
 * (and hint-mode next steps). Casual chat and non-teaching replies
 * should not show these.
 */

const CHITCHAT_STUDENT = [
  'hi',
  'hii',
  'hiii',
  'hello',
  'helloo',
  'hey',
  'heya',
  'hiya',
  'yo',
  'sup',
  "what's up",
  'whats up',
  'how are you',
  'how are you doing',
  "how's it going",
  'hows it going',
  'how r you',
  'good morning',
  'good afternoon',
  'good evening',
  'thanks',
  'thank you',
  'thx',
  'ok',
  'okay',
  'bye',
  'goodbye',
  'see you',
  'who are you',
  "what's your name",
  'whats your name',
  'what is your name',
  'nice to meet you',
  'gm',
]

const FOLLOW_UP_ONLY = /^(yes|yeah|yep|yup|no|nope|sure|ok|okay|thanks|thank you|thx|got it|cool|great|nice)[.!?]*$/i

function normalizeStudent(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[!.?,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b(mathmate|mate)\b/g, '')
    .trim()
}

export function isChitchatStudentMessage(text) {
  const t = normalizeStudent(text)
  if (!t || t.length > 72) return false
  if (FOLLOW_UP_ONLY.test(t)) return true
  return CHITCHAT_STUDENT.some(
    (g) => t === g || t.startsWith(`${g} `) || t.endsWith(` ${g}`)
  )
}

function isSocialTutorReply(text) {
  const t = String(text || '').trim()
  if (!t) return true
  return /^(hi|hello|hey|you're welcome|you are welcome|see you|got it|i'm doing well|i am doing well|thanks for asking)\b/i.test(
    t
  )
}

export function looksLikeMathsTeachingReply(text) {
  const t = String(text || '').trim()
  if (t.length < 50) return false
  if (isSocialTutorReply(t) && t.length < 280 && !/\$/.test(t)) return false

  const hasLatex = /\$(?!\$)[^$\n]{1,200}\$|\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/.test(t)
  const hasSteps = /(?:^|\n)\s*(?:\d+\.\s|#{2,3}\s+)/.test(t)
  const hasMathVocab =
    /(equation|factor|fraction|solve|simplif|expand|triangle|algebra|quadratic|linear|numerator|denominator|multiply|divide|angle|area|perimeter|pythag|percent|derivative|integral|coefficient|variable|expression|inequal|square root|theorem|formula|worked example|step)/i.test(
      t
    )

  if (hasLatex || hasSteps) return true
  return t.length >= 140 && hasMathVocab
}

export function getVisibleChatActions({ mode = 'tutor', tutorText = '', studentText = '' } = {}) {
  if (isChitchatStudentMessage(studentText)) return []

  const teaching = looksLikeMathsTeachingReply(tutorText)
  const hintNudge =
    mode === 'hint' &&
    String(tutorText || '').trim().length >= 40 &&
    !isSocialTutorReply(tutorText)

  if (!teaching && !hintNudge) return []

  if (mode === 'hint') return ['nextHint', 'showFullMethod', 'practice']
  if (mode === 'check') return teaching ? ['practice'] : []
  return ['practice', 'explainAgain', 'anotherExample']
}
