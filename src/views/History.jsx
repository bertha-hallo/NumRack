/**
 * History — previous tutoring conversations
 */

import Button from '../components/Button'
import { formatWhen } from '../lib/conversations'

export default function History({
  conversations,
  activeId,
  onOpen,
  onDelete,
  onFork,
  onNewChat,
}) {
  const listed = [...conversations]
    .filter((c) => (c.messages || []).some((m) => m.role === 'student' && !m.failed))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))

  return (
    <div className="max-w-reading">
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="page-title mb-2">
            History
          </h1>
          <p className="text-ink-soft text-lg">
            Previous chats. Open one to pick up where you left off.
          </p>
        </div>
        <Button id="history-new-chat" variant="secondary" onClick={onNewChat}>
          New chat
        </Button>
      </div>

      {listed.length === 0 ? (
        <div className="sheet p-6">
          <p className="text-ink-soft">
            No chats yet. Ask a question on Learn or start a new chat, and it will show up here.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {listed.map((chat) => {
            const count = (chat.messages || []).filter((m) => !m.failed).length
            const active = chat.id === activeId
            return (
              <li key={chat.id}>
                <div
                  className={`
                    flex items-stretch gap-2 border rounded-xl transition-colors
                    ${active ? 'border-leaf bg-lemon-wash' : 'border-graph bg-paper-raised hover:border-leaf/50'}
                  `}
                >
                  <button
                    type="button"
                    onClick={() => onOpen(chat.id)}
                    className="flex-1 text-left px-4 py-3 min-w-0 rounded-xl"
                  >
                    <p className="font-semibold text-ink truncate">{chat.title || 'New chat'}</p>
                    <p className="text-sm text-ink-soft mt-1">
                      {formatWhen(chat.updatedAt)}, {count} {count === 1 ? 'message' : 'messages'}
                      {active ? ', open now' : ''}
                    </p>
                  </button>
                  {onFork && (
                    <button
                      type="button"
                      onClick={() => onFork(chat.id)}
                      className="px-3 text-leaf-deep hover:bg-lemon-wash rounded-xl text-sm shrink-0 transition-colors font-semibold"
                      aria-label={`Start a copy of ${chat.title || 'chat'}`}
                    >
                      Copy
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDelete(chat.id)}
                    className="px-4 text-ink-soft hover:text-coral hover:bg-coral-wash rounded-xl text-sm shrink-0 transition-colors"
                    aria-label={`Delete ${chat.title || 'chat'}`}
                  >
                    Delete
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
