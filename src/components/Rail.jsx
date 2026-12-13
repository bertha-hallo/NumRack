/**
 * Rail - Desktop sidebar navigation
 */

import MathMateLogo from './MathMateLogo'
import NewChatButton from './NewChatButton'
import NotesChip from './NotesChip'
import NameSettings from './NameSettings'
import StudentAvatar from './StudentAvatar'
import { NAV_ITEMS } from './navItems'

export default function Rail({
  studentName,
  hasNotes,
  notesFileName,
  currentView,
  onNavigate,
  onNewChat,
  onHome,
  onChangeName,
  className = '',
}) {
  const name = (studentName || '').trim()

  return (
    <aside
      className={`w-rail flex-shrink-0 border-r border-graph bg-paper-raised/70 backdrop-blur-sm h-full overflow-y-auto ${className}`}
    >
      <div className="flex flex-col h-full px-5 py-6">
        <div className="mb-7">
          <MathMateLogo size="sm" onClick={onHome} />
        </div>

        <div className="mb-5">
          <NewChatButton onClick={onNewChat} />
        </div>

        <nav aria-label="Main" className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = currentView === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`
                  group relative w-full flex items-center gap-3 text-left px-3 py-2.5
                  rounded-lg transition-colors duration-100
                  ${active
                    ? 'text-ink font-semibold bg-lemon-wash'
                    : 'text-ink-soft hover:text-ink hover:bg-graph/50'
                  }
                `}
              >
                {active && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-leaf"
                    aria-hidden="true"
                  />
                )}
                <span className={active ? 'text-leaf-deep' : 'text-ink-soft group-hover:text-ink'}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="flex-1" />

        {hasNotes && (
          <div className="mt-6">
            <NotesChip fileName={notesFileName} />
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-graph flex items-center gap-3">
          <StudentAvatar name={name} size={40} />
          <div className="min-w-0">
            <p className="font-display font-bold text-lg text-ink leading-tight truncate" title={name}>
              {name}
            </p>
            {onChangeName && (
              <div className="mt-1">
                <NameSettings compact studentName={studentName} onSave={onChangeName} />
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}
