/**
 * Chat view: a tutoring conversation.
 * Smart scrolling, a pinned header, a composer that stays usable while the tutor replies.
 */

import { useState, useRef, useEffect, useCallback } from 'react'
import ChatMessage from '../components/ChatMessage'
import ChatActions from '../components/ChatActions'
import { getVisibleChatActions } from '../lib/chatActions'
import ErrorNote from '../components/ErrorNote'
import Button from '../components/Button'
import NotesChip from '../components/NotesChip'
import Avatar from '../components/Avatar'
import NotesChoiceDialog from '../components/NotesChoiceDialog'
import { uploadNotes } from '../lib/api'

const SUGGESTIONS = [
  'Help me factor x² − 9',
  'Explain fractions with a pizza',
  'Walk me through a linear equation',
  'What is the area of a triangle?',
]

const ANOTHER_EXAMPLE = 'Show me another worked example, a little different from the last one.'

const MODE_OPTIONS = [
  { value: 'tutor', label: 'Explain', desc: 'Full step-by-step walkthroughs' },
  { value: 'hint', label: 'Hints', desc: 'One nudge at a time — you do the work' },
  { value: 'check', label: 'Check my work', desc: 'Paste your working and I\'ll find mistakes' },
]

export default function Chat({
  conversationKey,
  title,
  messages,
  hasNotes,
  notesFileName,
  busy,
  error,
  mode = 'tutor',
  onSetMode,
  onSend,
  onRetry,
  onPractice,
  onExplainAgain,
  onAddNotes,
  onReplaceNotes,
  onRemoveNotes,
  onUseRecentNotes,
  onDismissNotesPrompt,
  notesPromptDismissed = false,
  recentNotesName = '',
  onNewChatFromNotes,
  onFork,
  studentName = '',
  sessionId,
}) {
  const [input, setInput] = useState('')
  const [atBottom, setAtBottom] = useState(true)
  const [attachBusy, setAttachBusy] = useState(false)
  const [attachNotice, setAttachNotice] = useState('')
  const [attachError, setAttachError] = useState('')
  const [notesMenuOpen, setNotesMenuOpen] = useState(false)
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const notesFileRef = useRef(null)
  const notesFileModeRef = useRef('replace')
  const atBottomRef = useRef(true)
  const lastSeenRef = useRef(null)

  const scrollToBottom = useCallback((smooth = true) => {
    const el = listRef.current
    if (!el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top: el.scrollHeight, behavior: smooth && !reduce ? 'smooth' : 'auto' })
  }, [])

  const handleScroll = () => {
    const el = listRef.current
    if (!el) return
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 140
    atBottomRef.current = near
    setAtBottom(near)
  }

  // Opening or switching conversation: jump to the latest message.
  useEffect(() => {
    setNotesMenuOpen(false)
    atBottomRef.current = true
    lastSeenRef.current = messages[messages.length - 1]?.id ?? null
    setAtBottom(true)
    setInput('')
    if (inputRef.current) inputRef.current.style.height = 'auto'
    requestAnimationFrame(() => scrollToBottom(false))
  }, [conversationKey, scrollToBottom])

  // New message or typing indicator: follow along unless the student scrolled up to read.
  // A long reply opens at its first line, not its last, so nothing is missed.
  useEffect(() => {
    const last = messages[messages.length - 1]
    const isNew = Boolean(last) && last.id !== lastSeenRef.current
    lastSeenRef.current = last?.id ?? null

    if (!(atBottomRef.current || last?.role === 'student')) return

    requestAnimationFrame(() => {
      const list = listRef.current
      if (!list) return
      if (isNew && last.role === 'tutor' && !busy) {
        const node = list.querySelector(`[data-msg-id="${last.id}"]`)
        if (node && node.offsetHeight > list.clientHeight - 120) {
          const top =
            node.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - 12
          const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          list.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
          return
        }
      }
      scrollToBottom(true)
    })
  }, [messages, busy, scrollToBottom])

  // Focus the box on desktop only, so phones do not pop the keyboard up unasked.
  useEffect(() => {
    if (window.matchMedia?.('(pointer: fine)').matches) inputRef.current?.focus()
  }, [conversationKey])

  const send = (text) => {
    const trimmed = (text ?? input).trim()
    if (!trimmed || busy) return
    onSend(trimmed)
    setInput('')
    if (inputRef.current) inputRef.current.style.height = 'auto'
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    send()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }

  const maxInputHeight = mode === 'check' ? 320 : 160

  const handleInput = (e) => {
    setInput(e.target.value)
    const el = e.target
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, maxInputHeight)}px`
  }

  const handleRetryError = () => {
    const failed = [...messages].reverse().find((m) => m.failed)
    if (failed) onRetry(failed)
  }

  const closeNotesMenu = () => {
    setNotesMenuOpen(false)
    onDismissNotesPrompt?.()
  }

  const openNotesFile = (mode) => {
    notesFileModeRef.current = mode
    notesFileRef.current?.click()
  }

  const handleAddNotesFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    const replace = notesFileModeRef.current === 'replace'
    const apply = replace && onReplaceNotes ? onReplaceNotes : onAddNotes
    if (!file || !apply) return

    setAttachBusy(true)
    setAttachError('')
    setAttachNotice('')
    try {
      const result = await uploadNotes({ file, sessionId })
      if (!result.text?.trim()) {
        setAttachError('This file has almost no selectable text. Try a PDF with real text, or paste the notes instead.')
        return
      }
      const outcome = apply(result.text, result.fileName || file.name)
      const verb = replace ? 'Using' : 'Added'
      const added = `${verb} ${result.fileName || file.name} in this chat.`
      setAttachNotice(outcome?.warning ? `${added} ${outcome.warning}` : added)
      closeNotesMenu()
    } catch (err) {
      setAttachError(err.message || 'Could not add those notes. Try a PDF or text file.')
    } finally {
      setAttachBusy(false)
    }
  }

  const lastTutorIndex = messages.findLastIndex((m) => m.role === 'tutor' && !m.failed)
  const lastTutorText = lastTutorIndex >= 0 ? messages[lastTutorIndex].text : ''
  let lastStudentText = ''
  for (let i = lastTutorIndex - 1; i >= 0; i -= 1) {
    if (messages[i].role === 'student' && !messages[i].failed) {
      lastStudentText = messages[i].text
      break
    }
  }
  const visibleActions = getVisibleChatActions({
    mode,
    tutorText: lastTutorText,
    studentText: lastStudentText,
  })
  const empty = messages.length === 0 && !busy
  const canSend = Boolean(input.trim()) && !busy
  const showNotesDialog =
    Boolean(onAddNotes) && (notesMenuOpen || (empty && !notesPromptDismissed))

  return (
    <div className="chat-shell">
      <NotesChoiceDialog
        open={showNotesDialog}
        hasNotes={hasNotes}
        notesFileName={notesFileName}
        recentNotesName={recentNotesName}
        choosing={attachBusy}
        onUseRecent={() => {
          onUseRecentNotes?.()
          closeNotesMenu()
        }}
        onChooseFile={() => openNotesFile('replace')}
        onRemove={() => {
          onRemoveNotes?.()
          closeNotesMenu()
        }}
        onKeep={closeNotesMenu}
        onContinueWithout={closeNotesMenu}
      />
      {!empty && (
        <div className="chat-head">
          <div className="chat-head-inner">
            <h1 className="font-display font-bold text-lg text-ink truncate min-w-0" title={title}>
              {title || 'New chat'}
            </h1>
            <div className="chat-head-notes">
              {hasNotes && <NotesChip fileName={notesFileName} className="shrink-0" />}
              {hasNotes && onNewChatFromNotes && (
                <button
                  type="button"
                  className="chat-notes-new"
                  onClick={onNewChatFromNotes}
                >
                  New chat from these notes
                </button>
              )}
              {onFork && (
                <button
                  type="button"
                  className="chat-fork"
                  onClick={() => onFork()}
                  title="Open a copy of this chat. The original stays as it is."
                >
                  Start a copy
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="chat-log-wrap">
        <div
          ref={listRef}
          onScroll={handleScroll}
          className="chat-log"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label="Conversation"
        >
          {empty && (
            <div className="chat-empty">
              <Avatar size={56} mood="happy" />
              {mode === 'check' ? (
                <>
                  <h1 className="page-title mt-4 mb-2">Check my work</h1>
                  <p className="text-ink-soft text-lg mb-6 max-w-[34rem]">
                    Paste a question and your working below. I will find the first mistake and help you fix it.
                  </p>
                </>
              ) : mode === 'hint' ? (
                <>
                  <h1 className="page-title mt-4 mb-2">Hints mode</h1>
                  <p className="text-ink-soft text-lg mb-6 max-w-[34rem]">
                    Ask a question and I will give you one hint at a time, so you can work it out yourself.
                  </p>
                </>
              ) : (
                <>
                  <h1 className="page-title mt-4 mb-2">Ask me anything</h1>
                  <p className="text-ink-soft text-lg mb-6 max-w-[34rem]">
                    {hasNotes
                      ? 'These notes stay in this chat only. A new chat starts without them unless you add notes again.'
                      : 'Say hello, then ask about homework, a topic you missed, or a step that did not click. I will walk through the maths with you, one step at a time.'}
                  </p>
                  {hasNotes && (
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      <NotesChip fileName={notesFileName} />
                      {onNewChatFromNotes && (
                        <button type="button" className="chat-notes-new" onClick={onNewChatFromNotes}>
                          New chat from these notes
                        </button>
                      )}
                    </div>
                  )}
                  <div className="chat-suggestions">
                    {hasNotes && (
                      <button
                        type="button"
                        className="chat-suggestion"
                        onClick={() => send('Teach me the main ideas from my notes.')}
                      >
                        Teach me from my notes
                      </button>
                    )}
                    {SUGGESTIONS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="chat-suggestion"
                        onClick={() => send(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          <div className="chat-messages">
            {messages.map((message, index) => (
              <div key={message.id} data-msg-id={message.id} className="animate-fade-in">
                <ChatMessage
                  role={message.role}
                  text={message.text}
                  at={message.at}
                  failed={message.failed}
                  onRetry={message.failed ? () => onRetry(message) : undefined}
                  studentName={studentName}
                />

                {index === lastTutorIndex && !busy && visibleActions.length > 0 && (
                  <ChatActions
                    actions={visibleActions}
                    onPractice={onPractice}
                    onExplainAgain={onExplainAgain}
                    onAnotherExample={() => send(ANOTHER_EXAMPLE)}
                    onNextHint={() => send('Give me the next hint.')}
                    onShowFullMethod={() => onSend('Show me the full method now.', { modeOverride: 'tutor' })}
                    disabled={busy}
                    className="ml-0 sm:ml-[2.75rem] mt-2"
                  />
                )}
              </div>
            ))}

            {busy && messages[messages.length - 1]?.role !== 'tutor' && (
              <div className="flex gap-2.5 sm:gap-3 items-start animate-fade-in" role="status" aria-label="MathMate is typing">
                <Avatar size={32} mood="thinking" className="mt-0.5" />
                <div className="chat-typing" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>
        </div>

        {!atBottom && messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              atBottomRef.current = true
              scrollToBottom(true)
            }}
            className="chat-jump"
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 8l5 5 5-5" />
            </svg>
            Latest
          </button>
        )}
      </div>

      <div className="chat-composer">
        {error && (
          <div className="chat-composer-extras">
            <ErrorNote message={error} onRetry={handleRetryError} className="mb-3" />
          </div>
        )}

        {onSetMode && (
          <div className="chat-composer-extras">
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              {MODE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSetMode(opt.value)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    mode === opt.value
                      ? 'bg-leaf text-white'
                      : 'bg-paper-raised border border-graph text-ink-soft hover:border-leaf/50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-ink-soft mb-1">
              {MODE_OPTIONS.find((o) => o.value === mode)?.desc}
            </p>
          </div>
        )}

        {(attachNotice || attachError) && (
          <div className="chat-composer-extras">
            {attachNotice && (
              <p className="chat-attach-notice" role="status">
                {attachNotice}
              </p>
            )}
            {attachError && <ErrorNote message={attachError} className="mb-2" />}
          </div>
        )}

        <form onSubmit={handleSubmit} className="chat-composer-row">
          <input
            ref={notesFileRef}
            type="file"
            accept=".pdf,.txt,text/plain,application/pdf"
            className="sr-only"
            onChange={handleAddNotesFile}
            tabIndex={-1}
            aria-hidden="true"
          />
          {onAddNotes && (
            <button
              type="button"
              className="chat-attach"
              onClick={() => setNotesMenuOpen(true)}
              disabled={attachBusy}
              aria-label="Class notes for this chat"
              title="Class notes for this chat"
            >
              {attachBusy ? (
                <span className="chat-attach-busy" aria-hidden="true" />
              ) : (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M10 4v12M4 10h12" />
                </svg>
              )}
            </button>
          )}
          <label htmlFor="chat-input" className="sr-only">
            Message the tutor
          </label>
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={mode === 'check' ? 3 : 1}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={
              busy
                ? 'You can type your next question while I reply'
                : mode === 'check'
                  ? 'Paste the question, then your working, one step per line'
                  : 'Say hello or ask a maths question'
            }
            className="chat-input"
            style={mode === 'check' ? { maxHeight: `${maxInputHeight}px` } : undefined}
          />
          <Button type="submit" variant="primary" disabled={!canSend} className="chat-send">
            Send
          </Button>
        </form>
        <p className="chat-hint">Press Enter to send, Shift+Enter for a new line.</p>
      </div>
    </div>
  )
}
