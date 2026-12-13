import { describe, expect, it } from 'vitest'
import {
  getVisibleChatActions,
  isChitchatStudentMessage,
  looksLikeMathsTeachingReply,
} from './chatActions'

const WALKTHROUGH = `Let's factor this together.

1. Notice $x^2 - 9$ is a difference of squares.
2. Write it as $(x-3)(x+3)$.

Want to try a similar one?`

describe('isChitchatStudentMessage', () => {
  it('treats greetings and thanks as chitchat', () => {
    expect(isChitchatStudentMessage('hi')).toBe(true)
    expect(isChitchatStudentMessage('Thanks!')).toBe(true)
    expect(isChitchatStudentMessage('how are you')).toBe(true)
    expect(isChitchatStudentMessage('ok')).toBe(true)
  })

  it('does not treat maths questions as chitchat', () => {
    expect(isChitchatStudentMessage('Help me factor x^2 - 9')).toBe(false)
    expect(isChitchatStudentMessage('Explain that again more simply, with a worked example.')).toBe(
      false
    )
  })
})

describe('looksLikeMathsTeachingReply', () => {
  it('accepts a stepped walkthrough with latex', () => {
    expect(looksLikeMathsTeachingReply(WALKTHROUGH)).toBe(true)
  })

  it('rejects short greetings', () => {
    expect(
      looksLikeMathsTeachingReply(
        "Hi! I'm MathMate. We can have a quick chat, then jump into any maths you want."
      )
    ).toBe(false)
    expect(
      looksLikeMathsTeachingReply("You're welcome. What would you like to work on next?")
    ).toBe(false)
  })
})

describe('getVisibleChatActions', () => {
  it('hides actions on greetings and thanks', () => {
    expect(
      getVisibleChatActions({
        mode: 'tutor',
        studentText: 'hi',
        tutorText: "Hi! I'm MathMate. How are you today?",
      })
    ).toEqual([])
    expect(
      getVisibleChatActions({
        mode: 'tutor',
        studentText: 'thanks',
        tutorText: "You're welcome. What would you like to work on next?",
      })
    ).toEqual([])
  })

  it('shows practice, explain again, and another example after a walkthrough', () => {
    expect(
      getVisibleChatActions({
        mode: 'tutor',
        studentText: 'Help me factor x^2 - 9',
        tutorText: WALKTHROUGH,
      })
    ).toEqual(['practice', 'explainAgain', 'anotherExample'])
  })

  it('shows hint next steps after a maths hint', () => {
    expect(
      getVisibleChatActions({
        mode: 'hint',
        studentText: 'Solve 2x + 3 = 11',
        tutorText:
          'Start by isolating the term with $x$. What happens if you subtract 3 from both sides? Try that and send your attempt.',
      })
    ).toEqual(['nextHint', 'showFullMethod', 'practice'])
  })

  it('shows hint next steps after a short nudge without latex', () => {
    expect(
      getVisibleChatActions({
        mode: 'hint',
        studentText: 'Solve 2x + 3 = 11',
        tutorText: 'What do you get if you take 3 away from both sides first? Send your attempt.',
      })
    ).toEqual(['nextHint', 'showFullMethod', 'practice'])
  })

  it('shows only practice after a real check-mode mark', () => {
    expect(
      getVisibleChatActions({
        mode: 'check',
        studentText: '2x+3=11\n2x=8\nx=4',
        tutorText:
          'Your working is correct. You isolated $x$ by subtracting 3, then divided by 2. Well done.',
      })
    ).toEqual(['practice'])
  })

  it('hides check-mode actions when the tutor is still waiting for working', () => {
    expect(
      getVisibleChatActions({
        mode: 'check',
        studentText: 'Check this: 2x+3=11',
        tutorText: 'Please paste your working, one step per line, and I will mark it.',
      })
    ).toEqual([])
  })
})
