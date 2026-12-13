/**
 * MathMate App
 * Main application component with view state and data management
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import * as storage from './lib/storage'
import * as api from './lib/api'
import { generateId } from './lib/text'
import { mergeNotes, mergeNotesNames } from './lib/notes'
import {
  CONVO_KEYS,
  createConversation,
  forkConversation,
  migrateConversations,
  attachLegacyNotesToConversations,
  titleFromMessages,
  shouldRecordChatWorked,
  loadWorkedItems,
} from './lib/conversations'

import Home from './views/Home'
import Welcome from './views/Welcome'
import Dashboard from './views/Dashboard'
import Chat from './views/Chat'
import Practice from './views/Practice'
import Notes from './views/Notes'
import History from './views/History'
import Worked from './views/Worked'

import Rail from './components/Rail'
import BottomBar from './components/BottomBar'
import MathMateLogo from './components/MathMateLogo'
import NewChatButton from './components/NewChatButton'

const KEYS = {
  name: 'name',
  session: 'session',
  thread: 'thread',
  notesText: 'notesText',
  notesName: 'notesName',
  difficulty: 'difficulty',
  reviewSchedule: 'reviewSchedule',
}

const MAX_THREAD_SIZE = 100

export default function App() {
  const [studentName, setStudentName] = useState(() => (storage.get(KEYS.name) || '').trim())
  const [conversations, setConversations] = useState(() =>
    attachLegacyNotesToConversations(
      migrateConversations(
        storage.get(CONVO_KEYS.conversations),
        storage.get(KEYS.thread),
        storage.get(KEYS.session)
      ),
      storage.get(KEYS.notesText),
      storage.get(KEYS.notesName)
    )
  )
  const [activeId, setActiveId] = useState(() => storage.get(CONVO_KEYS.activeId) || null)
  const [workedItems, setWorkedItems] = useState(() => loadWorkedItems())
  const [notesDraft, setNotesDraft] = useState(() => storage.get(KEYS.notesText) || '')
  const [notesDraftName, setNotesDraftName] = useState(() => storage.get(KEYS.notesName) || '')
  const [difficulty, setDifficultyState] = useState(() => storage.get(KEYS.difficulty) || 'medium')
  const [reviewSchedule, setReviewScheduleState] = useState(() => storage.get(KEYS.reviewSchedule) || [])

  const [view, setView] = useState(() => (studentName ? 'dashboard' : 'home'))
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  const [practiceStatus, setPracticeStatus] = useState('idle')
  const [practiceQuestions, setPracticeQuestions] = useState([])
  const [practiceError, setPracticeError] = useState('')
  const [checkingId, setCheckingId] = useState(null)

  const conversationsRef = useRef(conversations)
  conversationsRef.current = conversations
  const activeIdRef = useRef(activeId)
  activeIdRef.current = activeId
  const busyIdRef = useRef(null)
  busyIdRef.current = busyId
  const practiceNotesRef = useRef('')
  const [practiceNotesName, setPracticeNotesName] = useState('')

  const activeConversation =
    conversations.find((c) => c.id === activeId) || conversations[0]
  const thread = activeConversation?.messages || []
  const busy = Boolean(activeConversation) && busyId === activeConversation.id
  const sessionId = activeConversation?.sessionId || activeConversation?.id
  const chatMode = activeConversation?.mode || 'tutor'
  const chatNotesText = (activeConversation?.notesText || '').trim()
  const hasNotes = chatNotesText.length > 0
  const notesName = activeConversation?.notesName || ''

  useEffect(() => {
    if (!activeId && conversations[0]) {
      setActiveId(conversations[0].id)
    }
  }, [activeId, conversations])

  useEffect(() => {
    storage.set(CONVO_KEYS.conversations, conversations)
  }, [conversations])

  useEffect(() => {
    if (activeId) storage.set(CONVO_KEYS.activeId, activeId)
  }, [activeId])

  useEffect(() => {
    storage.set(CONVO_KEYS.worked, workedItems)
  }, [workedItems])

  const setDifficulty = useCallback((d) => {
    setDifficultyState(d)
    storage.set(KEYS.difficulty, d)
  }, [])

  const setReviewSchedule = useCallback((updater) => {
    setReviewScheduleState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      storage.set(KEYS.reviewSchedule, next)
      return next
    })
  }, [])

  const dueReviewItems = reviewSchedule.filter((r) => r.dueAt <= Date.now() && r.streak < 3)

  const patchConversation = useCallback((conversationId, updater) => {
    setConversations((prev) => {
      const id = conversationId || activeIdRef.current || prev[0]?.id
      if (!id) return prev
      if (!activeIdRef.current) {
        activeIdRef.current = id
        setActiveId(id)
      }
      return prev.map((c) => {
        if (c.id !== id) return c
        const next = updater(c)
        const messages = (next.messages || []).slice(-MAX_THREAD_SIZE)
        return {
          ...next,
          messages,
          title: titleFromMessages(messages),
          updatedAt: Date.now(),
        }
      })
    })
  }, [])

  const recordWorked = useCallback((item) => {
    setWorkedItems((prev) => {
      const duplicate = prev.find(
        (w) =>
          w.source === item.source &&
          w.question === item.question &&
          w.conversationId === item.conversationId
      )
      if (duplicate) {
        return prev.map((w) =>
          w.id === duplicate.id ? { ...w, ...item, id: duplicate.id, createdAt: Date.now() } : w
        )
      }
      return [{ ...item, id: generateId(), createdAt: Date.now() }, ...prev]
    })
  }, [])

  const handleSetMode = useCallback((mode) => {
    const id = activeIdRef.current
    if (!id) return
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, mode } : c))
    )
  }, [])

  const handleWelcomeComplete = useCallback((name) => {
    const trimmed = (name || '').trim()
    setStudentName(trimmed)
    storage.set(KEYS.name, trimmed)
    setView('dashboard')
  }, [])

  const handleChangeName = useCallback((name) => {
    const trimmed = (name || '').trim()
    setStudentName(trimmed)
    storage.set(KEYS.name, trimmed)
  }, [])

  const goHome = useCallback(() => {
    setError('')
    setView('home')
  }, [])

  const handleNavigate = useCallback((newView) => {
    setError('')
    if (newView === 'practice') {
      practiceNotesRef.current = ''
      setPracticeNotesName('')
    }
    setView(newView)
  }, [])

  const handleNewChat = useCallback(() => {
    const current = conversationsRef.current.find((c) => c.id === activeIdRef.current)
    const isEmpty = !(current?.messages || []).some((m) => m.role === 'student' && !m.failed)
    const emptyWithoutNotes = isEmpty && current && !(current.notesText || '').trim()

    if (emptyWithoutNotes) {
      setError('')
      setView('chat')
      return
    }

    const next = createConversation()
    setConversations((prev) => [next, ...prev])
    setActiveId(next.id)
    setPracticeStatus('idle')
    setPracticeQuestions([])
    setPracticeError('')
    setError('')
    setView('chat')
  }, [])

  const handleOpenConversation = useCallback((id) => {
    setActiveId(id)
    setError('')
    setView('chat')
  }, [])

  const handleDeleteConversation = useCallback((id) => {
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id)
      if (remaining.length === 0) {
        const fresh = createConversation()
        setActiveId(fresh.id)
        return [fresh]
      }
      if (activeIdRef.current === id) {
        setActiveId(remaining[0].id)
      }
      return remaining
    })
  }, [])

  const handleSendMessage = useCallback(async (message, { modeOverride } = {}) => {
    const current =
      conversationsRef.current.find((c) => c.id === activeIdRef.current) ||
      conversationsRef.current[0]
    if (!current) return
    if (busyIdRef.current === current.id) return

    const conversationId = current.id
    const sendMode = modeOverride || current.mode || 'tutor'
    setError('')
    setBusyId(conversationId)

    const studentMessage = {
      id: generateId(),
      role: 'student',
      text: message,
      at: Date.now(),
      failed: false,
    }
    const isCheckMode = sendMode === 'check'
    const recordChat = isCheckMode ? false : shouldRecordChatWorked(message)

    patchConversation(conversationId, (c) => ({
      ...c,
      messages: [...(c.messages || []), studentMessage],
      ...(recordChat ? { lessonTopic: message } : {}),
    }))

    const history = (current.messages || [])
      .filter((m) => !m.failed)
      .map((m) => ({
        role: m.role === 'student' ? 'user' : 'assistant',
        content: m.text,
      }))

    let tutorId = null
    try {
      const live =
        conversationsRef.current.find((c) => c.id === conversationId) || current
      const notes = (live.notesText || '').trim()
      const result = await api.sendChat({
        sessionId: current.sessionId || current.id,
        message,
        studentName,
        mode: sendMode,
        notesContext: notes || undefined,
        history,
        onDelta: (text) => {
          if (!tutorId) {
            tutorId = generateId()
            patchConversation(conversationId, (c) => ({
              ...c,
              messages: [
                ...(c.messages || []),
                {
                  id: tutorId,
                  role: 'tutor',
                  text,
                  at: Date.now(),
                },
              ],
            }))
            return
          }
          patchConversation(conversationId, (c) => ({
            ...c,
            messages: (c.messages || []).map((m) =>
              m.id === tutorId ? { ...m, text } : m
            ),
          }))
        },
      })

      if (tutorId) {
        patchConversation(conversationId, (c) => ({
          ...c,
          messages: (c.messages || []).map((m) =>
            m.id === tutorId
              ? { ...m, text: result.reply, usedNotes: result.usedNotes }
              : m
          ),
        }))
      } else {
        patchConversation(conversationId, (c) => ({
          ...c,
          messages: [
            ...(c.messages || []),
            {
              id: generateId(),
              role: 'tutor',
              text: result.reply,
              at: Date.now(),
              usedNotes: result.usedNotes,
            },
          ],
        }))
      }

      if (isCheckMode) {
        const firstLine = message.split('\n')[0].trim()
        const label = firstLine.length > 48 ? `${firstLine.slice(0, 45)}…` : firstLine
        recordWorked({
          source: 'chat',
          question: label,
          status: 'checked',
          conversationId,
          feedback: result.reply?.slice(0, 280),
        })
      } else if (recordChat) {
        recordWorked({
          source: 'chat',
          question: message,
          status: 'walked',
          conversationId,
          feedback: result.reply?.slice(0, 280),
        })
      }
    } catch (err) {
      patchConversation(conversationId, (c) => ({
        ...c,
        messages: (c.messages || [])
          .filter((m) => m.id !== tutorId)
          .map((m) => (m.id === studentMessage.id ? { ...m, failed: true } : m)),
      }))
      if (activeIdRef.current === conversationId) {
        setError(
          api.sanitizePublicError(
            err.message,
            "I couldn't reach the tutor. Check the server is running, then try again."
          )
        )
      }
    } finally {
      setBusyId((id) => (id === conversationId ? null : id))
    }
  }, [studentName, patchConversation, recordWorked])

  const openConversation = useCallback((next) => {
    conversationsRef.current = [next, ...conversationsRef.current.filter((c) => c.id !== next.id)]
    activeIdRef.current = next.id
    setConversations((prev) => [next, ...prev.filter((c) => c.id !== next.id)])
    setActiveId(next.id)
  }, [])

  // Start a question from the dashboard or topic picker in a fresh chat,
  // so it does not get tacked onto an older conversation.
  // Notes, if given, belong only to that new chat.
  const startNewChatWith = useCallback((message, extras = {}) => {
    const notesText = extras.notesText || ''
    const notesName = extras.notesName || ''
    const current = conversationsRef.current.find((c) => c.id === activeIdRef.current)
    const isEmpty = !(current?.messages || []).some((m) => m.role === 'student' && !m.failed)
    const currentHasNotes = Boolean((current?.notesText || '').trim())
    const incomingNotes = Boolean(notesText.trim())

    if (incomingNotes) {
      openConversation(createConversation('tutor', { notesText, notesName }))
    } else if (!(isEmpty && current && !currentHasNotes)) {
      openConversation(createConversation())
    }

    setError('')
    setView('chat')
    handleSendMessage(message)
  }, [handleSendMessage, openConversation])

  const handleRetryMessage = useCallback((failedMessage) => {
    if (!failedMessage) return
    const conversationId = activeIdRef.current
    patchConversation(conversationId, (c) => ({
      ...c,
      messages: (c.messages || []).filter((m) => m.id !== failedMessage.id),
    }))
    setError('')
    handleSendMessage(failedMessage.text)
  }, [handleSendMessage, patchConversation])

  const handleUseNotes = useCallback(() => {
    setView('notes')
  }, [])

  const handleSelectTopic = useCallback((selection) => {
    const topic = typeof selection === 'string' ? selection : selection.topic
    const subtopic = typeof selection === 'string' ? null : selection.subtopic
    const focus = subtopic ? subtopic : `general ${topic}`
    startNewChatWith(`Teach me ${focus} step by step, with an example.`)
  }, [startNewChatWith])

  const handleAskFromDashboard = useCallback((text) => {
    startNewChatWith(text)
  }, [startNewChatWith])

  const doGeneratePractice = useCallback(async ({ topic, missed } = {}) => {
    setPracticeStatus('generating')
    setPracticeError('')

    try {
      const current =
        conversationsRef.current.find((c) => c.id === activeIdRef.current) ||
        conversationsRef.current[0]
      const questions = await api.generatePractice({
        sessionId: current?.sessionId || current?.id || sessionId,
        topic: topic || current?.lessonTopic || undefined,
        count: 3,
        difficulty: storage.get(KEYS.difficulty) || 'medium',
        missed,
        notesContext: practiceNotesRef.current?.trim() || undefined,
      })
      setPracticeQuestions(questions)
      setPracticeStatus('ready')
    } catch (err) {
      setPracticeError(
        api.sanitizePublicError(
          err.message,
          "Couldn't generate questions. Please try again."
        )
      )
      setPracticeStatus('error')
    }
  }, [sessionId])

  const handlePracticeThis = useCallback(() => {
    const current =
      conversationsRef.current.find((c) => c.id === activeIdRef.current) ||
      conversationsRef.current[0]
    practiceNotesRef.current = current?.notesText || ''
    setPracticeNotesName(current?.notesName || '')
    setView('practice')
    doGeneratePractice()
  }, [doGeneratePractice])

  const handleExplainAgain = useCallback(() => {
    handleSendMessage('Explain that again more simply, with a worked example.')
  }, [handleSendMessage])

  const handleGeneratePractice = useCallback((topic) => {
    doGeneratePractice({ topic })
  }, [doGeneratePractice])

  const handleCheckAnswer = useCallback(async (question, studentAnswer) => {
    setCheckingId(question.id)

    try {
      const result = await api.checkAnswer({
        sessionId,
        questionId: question.id,
        question: question.question,
        correctAnswer: question.answer,
        studentAnswer,
      })
      setCheckingId(null)

      const sourceItemId = question.reviewSourceId || null

      recordWorked({
        source: 'practice',
        question: question.question,
        studentAnswer,
        status: result.correct ? 'correct' : 'not_quite',
        feedback: result.feedback,
        conversationId: activeIdRef.current,
        difficulty: storage.get(KEYS.difficulty) || 'medium',
        topic: question.topic,
      })

      if (!result.correct) {
        if (sourceItemId) {
          setReviewSchedule((prev) =>
            prev.map((r) =>
              r.id === sourceItemId
                ? { ...r, streak: 0, dueAt: Date.now() + 86400000 }
                : r
            )
          )
        } else {
          setReviewSchedule((prev) => [
            ...prev,
            {
              id: generateId(),
              question: question.question,
              topic: question.topic,
              createdAt: Date.now(),
              dueAt: Date.now() + 86400000,
              streak: 0,
              revisitCount: 0,
            },
          ])
        }
      } else if (sourceItemId) {
        setReviewSchedule((prev) =>
          prev.map((r) => {
            if (r.id !== sourceItemId) return r
            const nextStreak = r.streak + 1
            const intervals = [86400000, 3 * 86400000, 7 * 86400000]
            const delay = intervals[Math.min(nextStreak, intervals.length) - 1] || 7 * 86400000
            return {
              ...r,
              streak: nextStreak,
              dueAt: Date.now() + delay,
              revisitCount: (r.revisitCount || 0) + 1,
            }
          })
        )
      }

      return result
    } catch (err) {
      setCheckingId(null)
      return {
        error: true,
        feedback: api.sanitizePublicError(
          err.message,
          "Couldn't check your answer. Please try again."
        ),
      }
    }
  }, [sessionId, recordWorked, setReviewSchedule])

  const handleShowMeWhy = useCallback((question, studentAnswer) => {
    const message = `I got this wrong: ${question.question}. My answer was ${studentAnswer}. Walk me through the method. Do not start with the final answer.`
    setView('chat')
    handleSendMessage(message, { modeOverride: 'tutor' })
  }, [handleSendMessage])

  const handleNewPracticeSet = useCallback(() => {
    setPracticeQuestions([])
    setPracticeStatus('idle')
    setPracticeError('')
  }, [])

  const handlePracticeAgain = useCallback((questionText) => {
    practiceNotesRef.current = ''
    setPracticeNotesName('')
    setView('practice')
    doGeneratePractice({ topic: questionText })
  }, [doGeneratePractice])

  const handleRevisitMistakes = useCallback(() => {
    practiceNotesRef.current = ''
    setPracticeNotesName('')
    const due = reviewSchedule
      .filter((r) => r.dueAt <= Date.now() && r.streak < 3)
      .sort((a, b) => a.dueAt - b.dueAt)
      .slice(0, 5)
    if (due.length === 0) return
    setView('practice')
    setPracticeStatus('generating')
    setPracticeError('')
    ;(async () => {
      try {
        const current =
          conversationsRef.current.find((c) => c.id === activeIdRef.current) ||
          conversationsRef.current[0]
        const questions = await api.generatePractice({
          sessionId: current?.sessionId || current?.id || sessionId,
          missed: due.map((r) => r.question),
          notesContext: practiceNotesRef.current?.trim() || undefined,
        })
        const tagged = questions.map((q, i) => ({
          ...q,
          reviewSourceId: due[i]?.id || null,
          topic: due[i]?.topic,
        }))
        setPracticeQuestions(tagged)
        setPracticeStatus('ready')
      } catch (err) {
        setPracticeError(
          api.sanitizePublicError(
            err.message,
            "Couldn't generate questions. Please try again."
          )
        )
        setPracticeStatus('error')
      }
    })()
  }, [reviewSchedule, sessionId])

  const handleSaveNotes = useCallback((text, name) => {
    setNotesDraft('')
    setNotesDraftName('')
    storage.remove(KEYS.notesText)
    storage.remove(KEYS.notesName)
    const label = (name || 'my notes').trim() || 'my notes'
    startNewChatWith(`Teach me the main ideas from ${label}.`, {
      notesText: text,
      notesName: name,
    })
  }, [startNewChatWith])

  const handleClearNotes = useCallback(() => {
    setNotesDraft('')
    setNotesDraftName('')
    storage.remove(KEYS.notesText)
    storage.remove(KEYS.notesName)
  }, [])

  const writeActiveNotes = useCallback((notesText, notesName, extra = {}) => {
    const id = activeIdRef.current
    conversationsRef.current = conversationsRef.current.map((c) =>
      c.id === id ? { ...c, notesText, notesName, ...extra } : c
    )
    patchConversation(id, (c) => ({
      ...c,
      notesText,
      notesName,
      ...extra,
    }))
  }, [patchConversation])

  const handleAddChatNotes = useCallback((text, name) => {
    const id = activeIdRef.current
    const current = conversationsRef.current.find((c) => c.id === id)
    const merged = mergeNotes(current?.notesText, text, name)
    const nextName = mergeNotesNames(current?.notesName, name)
    writeActiveNotes(merged.text, nextName, { notesPromptDismissed: true })
    return { warning: merged.warning || '' }
  }, [writeActiveNotes])

  const handleReplaceChatNotes = useCallback((text, name) => {
    const merged = mergeNotes('', text, name)
    writeActiveNotes(merged.text, name || 'Pasted notes', { notesPromptDismissed: true })
    return { warning: merged.warning || '' }
  }, [writeActiveNotes])

  const handleRemoveChatNotes = useCallback(() => {
    writeActiveNotes('', '', { notesPromptDismissed: true })
  }, [writeActiveNotes])

  const handleDismissNotesPrompt = useCallback(() => {
    const id = activeIdRef.current
    if (!id) return
    conversationsRef.current = conversationsRef.current.map((c) =>
      c.id === id ? { ...c, notesPromptDismissed: true } : c
    )
    patchConversation(id, (c) => ({ ...c, notesPromptDismissed: true }))
  }, [patchConversation])

  const handleUseRecentNotes = useCallback(() => {
    const id = activeIdRef.current
    const recent = [...conversationsRef.current]
      .filter((c) => c.id !== id && (c.notesText || '').trim())
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0]
    if (!recent) return
    writeActiveNotes(recent.notesText, recent.notesName || 'Class notes', {
      notesPromptDismissed: true,
    })
  }, [writeActiveNotes])

  const handleForkChat = useCallback((conversationId) => {
    const id = typeof conversationId === 'string' ? conversationId : activeIdRef.current
    const current = conversationsRef.current.find((c) => c.id === id)
    const hasContent = (current?.messages || []).some((m) => !m.failed && m.text?.trim())
    if (!current || !hasContent) return

    const next = forkConversation(current)
    openConversation(next)
    setError('')
    setView('chat')
  }, [openConversation])

  const handleNewChatFromNotes = useCallback(() => {
    const current =
      conversationsRef.current.find((c) => c.id === activeIdRef.current) ||
      conversationsRef.current[0]
    const notesText = (current?.notesText || '').trim()
    if (!notesText) {
      handleNewChat()
      return
    }
    const label = (current.notesName || 'my notes').trim() || 'my notes'
    startNewChatWith(`Teach me the main ideas from ${label}.`, {
      notesText,
      notesName: current.notesName || '',
    })
  }, [handleNewChat, startNewChatWith])

  const recentChat = [...conversations]
    .filter((c) => (c.messages || []).some((m) => m.role === 'student' && !m.failed))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0]

  const recentNotesChat = [...conversations]
    .filter((c) => c.id !== activeConversation?.id && (c.notesText || '').trim())
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0]

  if (view === 'home') {
    return <Home onStart={() => setView(studentName ? 'dashboard' : 'welcome')} />
  }

  if (view === 'welcome') {
    return (
      <Welcome
        initialName={studentName}
        onComplete={handleWelcomeComplete}
        onBack={() => setView('home')}
      />
    )
  }

  const isChat = view === 'chat'

  return (
    <div className="app-shell math-bg flex relative">
      {isChat ? (
        <a href="#chat-input" className="skip-link">
          Skip to chat input
        </a>
      ) : (
        <a
          href={
            view === 'notes'
              ? '#notes-paste'
              : view === 'practice'
                ? (practiceQuestions[0] ? `#answer-${practiceQuestions[0].id}` : '#practice-generate')
                : view === 'history'
                  ? '#history-new-chat'
                  : '#main-first-field'
          }
          className="skip-link"
        >
          Skip to first field
        </a>
      )}

      <div className="hidden md:flex md:h-full">
        <Rail
          studentName={studentName}
          hasNotes={view === 'chat' && hasNotes}
          notesFileName={notesName}
          currentView={view}
          onNavigate={handleNavigate}
          onNewChat={handleNewChat}
          onHome={goHome}
          onChangeName={handleChangeName}
        />
      </div>

      <main className="app-main">
        <header className="md:hidden border-b border-graph bg-paper-raised/90 backdrop-blur-sm px-4 py-2.5 flex-shrink-0">
          <div className="flex items-center justify-between gap-3">
            <MathMateLogo size="sm" onClick={goHome} />
            <NewChatButton onClick={handleNewChat} compact />
          </div>
        </header>

        {isChat ? (
          <div className="app-chat-pane">
            <Chat
              conversationKey={activeConversation?.id}
              title={activeConversation?.title}
              messages={thread}
              hasNotes={hasNotes}
              notesFileName={notesName}
              busy={busy}
              error={error}
              mode={chatMode}
              onSetMode={handleSetMode}
              onSend={handleSendMessage}
              onRetry={handleRetryMessage}
              onPractice={handlePracticeThis}
              onExplainAgain={handleExplainAgain}
              onAddNotes={handleAddChatNotes}
              onReplaceNotes={handleReplaceChatNotes}
              onRemoveNotes={handleRemoveChatNotes}
              onUseRecentNotes={handleUseRecentNotes}
              onDismissNotesPrompt={handleDismissNotesPrompt}
              notesPromptDismissed={Boolean(activeConversation?.notesPromptDismissed)}
              recentNotesName={recentNotesChat?.notesName || ''}
              onNewChatFromNotes={handleNewChatFromNotes}
              onFork={handleForkChat}
              studentName={studentName}
              sessionId={sessionId}
            />
          </div>
        ) : (
          <div className="app-scroll">
            <div className="max-w-content mx-auto w-full">
              {view === 'dashboard' && (
                <Dashboard
                  studentName={studentName}
                  hasNotes={false}
                  notesFileName=""
                  recentChat={recentChat}
                  onAsk={handleAskFromDashboard}
                  onOpenChat={handleOpenConversation}
                  onUseNotes={handleUseNotes}
                  onSelectTopic={handleSelectTopic}
                  onChangeName={handleChangeName}
                  dueReviewCount={dueReviewItems.length}
                  onRevisitMistakes={handleRevisitMistakes}
                />
              )}

              {view === 'history' && (
                <History
                  conversations={conversations}
                  activeId={activeConversation?.id}
                  onOpen={handleOpenConversation}
                  onDelete={handleDeleteConversation}
                  onFork={handleForkChat}
                  onNewChat={handleNewChat}
                />
              )}

              {view === 'worked' && (
                <Worked
                  items={workedItems}
                  onOpenChat={handleOpenConversation}
                  onPracticeAgain={handlePracticeAgain}
                  reviewSchedule={reviewSchedule}
                />
              )}

              {view === 'practice' && (
                <Practice
                  questions={practiceQuestions}
                  status={practiceStatus}
                  hasNotes={Boolean(practiceNotesName)}
                  notesFileName={practiceNotesName}
                  error={practiceError}
                  onGenerate={handleGeneratePractice}
                  onCheck={handleCheckAnswer}
                  onShowMeWhy={handleShowMeWhy}
                  onNewSet={handleNewPracticeSet}
                  checkingId={checkingId}
                  difficulty={difficulty}
                  onSetDifficulty={setDifficulty}
                  dueReviewCount={dueReviewItems.length}
                  onRevisitMistakes={handleRevisitMistakes}
                />
              )}

              {view === 'notes' && (
                <Notes
                  currentNotes={notesDraft}
                  currentFileName={notesDraftName}
                  sessionId={sessionId}
                  onSaveNotes={handleSaveNotes}
                  onClearNotes={handleClearNotes}
                />
              )}
            </div>
          </div>
        )}
      </main>

      <div className="md:hidden">
        <BottomBar currentView={view} onNavigate={handleNavigate} />
      </div>
    </div>
  )
}
