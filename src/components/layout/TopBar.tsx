import { useEffect, useRef, useState } from 'react'
import { Bell, Plus, TrendingDown, TrendingUp, Users } from 'lucide-react'
import { getGreeting } from '../../utils/format'
import { useApp } from '../../context/AppContext'
import { NotificationPanel } from './NotificationPanel'

export type QuickAction = 'expense' | 'income' | 'shared'

interface TopBarProps {
  onMenuClick: () => void
  onOpenAction: (action: QuickAction) => void
}

const QUICK_ACTIONS: { action: QuickAction; label: string; icon: typeof TrendingUp; accent: string }[] = [
  { action: 'expense', label: 'Gasto', icon: TrendingDown, accent: 'text-coral' },
  { action: 'income', label: 'Ingreso', icon: TrendingUp, accent: 'text-green' },
  { action: 'shared', label: 'Gasto compartido', icon: Users, accent: 'text-purple' },
]

function QuickActionMenu({ onSelect, onClose }: { onSelect: (action: QuickAction) => void; onClose: () => void }) {
  return (
    <div
      role="menu"
      aria-label="Acciones rápidas"
      className="absolute right-0 top-[calc(100%+8px)] w-52 bg-surface border border-border rounded-2xl shadow-xl z-50 py-1.5 overflow-hidden"
    >
      <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-[1px] text-muted">Registrar</div>
      {QUICK_ACTIONS.map(item => (
        <button
          key={item.action}
          type="button"
          role="menuitem"
          onClick={() => { onSelect(item.action); onClose() }}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-navy hover:bg-border-light transition-colors bg-transparent border-none cursor-pointer"
        >
          <item.icon size={16} className={item.accent} />
          {item.label}
        </button>
      ))}
    </div>
  )
}

export function TopBar({ onMenuClick, onOpenAction }: TopBarProps) {
  const { unreadCount, user, preferences } = useApp()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const notificationsRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!notificationsOpen && !menuOpen) return
    function handlePointerDown(e: PointerEvent) {
      const target = e.target as Node
      const insideNotifications = notificationsRef.current?.contains(target)
      const insideMenu = menuRef.current?.contains(target)
      if (!insideNotifications && !insideMenu) {
        setNotificationsOpen(false)
        setMenuOpen(false)
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setNotificationsOpen(false)
        setMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [notificationsOpen, menuOpen, notificationsRef, menuRef])

  const showsBadge = preferences.notificationsEnabled && unreadCount > 0

  return (
    <header className="bg-surface border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-20 lg:px-9">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-navy text-xl p-1 bg-transparent border-none cursor-pointer"
          aria-label="Abrir menú"
        >
          ☰
        </button>
        <div>
          <div className="text-sm text-muted">{getGreeting()}</div>
          <div className="text-xl font-bold text-navy">{user.name}</div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => { setNotificationsOpen(o => !o); setMenuOpen(false) }}
            className={`relative w-9 h-9 rounded-lg border border-border bg-surface flex items-center justify-center cursor-pointer hover:bg-border-light transition-colors ${notificationsOpen ? 'bg-border-light border-teal/40' : ''}`}
            aria-label={`Notificaciones${showsBadge ? ` (${unreadCount} sin leer)` : ''}`}
            aria-expanded={notificationsOpen}
          >
            <Bell size={16} className="text-navy" />
            {showsBadge && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-coral rounded-full text-[9px] font-bold text-white flex items-center justify-center border-2 border-surface">
                {unreadCount}
              </span>
            )}
          </button>
          <NotificationPanel open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
        </div>

        {/* Quick action */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => { setMenuOpen(o => !o); setNotificationsOpen(false) }}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal text-white rounded-lg text-[13px] font-semibold border-none cursor-pointer hover:bg-teal/90 transition-colors"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <Plus size={15} />
            Añadir
          </button>
          {menuOpen && (
            <QuickActionMenu onSelect={onOpenAction} onClose={() => setMenuOpen(false)} />
          )}
        </div>
      </div>
    </header>
  )
}