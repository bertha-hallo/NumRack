/**
 * BottomBar - Mobile navigation
 */

import { NAV_ITEMS } from './navItems'

export default function BottomBar({
  currentView,
  onNavigate,
  className = '',
}) {
  return (
    <nav
      aria-label="Main"
      className={`fixed bottom-0 left-0 right-0 z-20 bg-paper-raised/95 backdrop-blur-sm border-t border-graph ${className}`}
    >
      <div className="flex justify-around items-center px-0.5 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = currentView === item.id

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`bottom-nav-item ${isActive ? 'is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="bottom-nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="bottom-nav-label">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
