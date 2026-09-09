import { useEffect, useRef } from 'react'
import { CheckCheck } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { NOTIFICATION_CHIP, type Notification } from '../../types'
import { formatShortDate } from '../../utils/format'

interface NotificationPanelProps {
  open: boolean
  onClose: () => void
}

export function NotificationPanel({ open, onClose }: NotificationPanelProps) {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useApp()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handlePointerDown(e: PointerEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose()
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Notificaciones"
      className="absolute right-0 top-[calc(100%+8px)] w-[min(24rem,calc(100vw-2rem))] bg-surface border border-border rounded-2xl shadow-xl z-50 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-light">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-navy">Notificaciones</span>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-coral text-white text-[10px] font-bold">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllNotificationsRead}
            className="flex items-center gap-1 text-[11px] font-medium text-teal hover:underline bg-transparent border-none cursor-pointer"
          >
            <CheckCheck size={13} />
            Marcar todas leídas
          </button>
        )}
      </div>

      <div className="max-h-80 overflow-y-auto flex flex-col">
        {notifications.length === 0 ? (
          <div className="text-center py-10 text-sm text-muted">
            <div className="text-3xl mb-2" aria-hidden="true">🔔</div>
            Sin notificaciones
          </div>
        ) : (
          notifications.map(n => (
            <NotificationItem key={n.id} notification={n} onRead={() => markNotificationRead(n.id)} />
          ))
        )}
      </div>
    </div>
  )
}

function NotificationItem({ notification, onRead }: { notification: Notification; onRead: () => void }) {
  const unread = !notification.read
  return (
    <button
      type="button"
      onClick={() => unread && onRead()}
      className={`w-full text-left flex items-start gap-3 px-4 py-3.5 border-b border-border-light last:border-b-0 transition-colors ${
        unread ? 'bg-amber-light/40 hover:bg-amber-light/60' : 'hover:bg-border-light'
      }`}
    >
      <span className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${NOTIFICATION_CHIP[notification.type]}`} aria-hidden="true" />
      <span className="flex-1 min-w-0">
        <span className={`block text-[13px] leading-snug ${unread ? 'font-semibold' : 'font-medium'} text-navy`}>
          {notification.title}
        </span>
        <span className="block text-xs text-muted mt-0.5 leading-snug">{notification.message}</span>
      </span>
      <span className="text-[10px] text-muted shrink-0 mt-0.5">{formatShortDate(notification.date)}</span>
    </button>
  )
}