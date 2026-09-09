import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { CATEGORY_LABELS, NOTIFICATION_CHIP } from '../types'
import { formatShortDate } from '../utils/format'

const CURRENCIES = [
  { code: 'USD', label: 'Dólar (US$)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'MXN', label: 'Peso mexicano (MX$)' },
  { code: 'PEN', label: 'Sol peruano (S/)' },
]

interface ToggleProps {
  checked: boolean
  onChange: (value: boolean) => void
  onLabel: string
  offLabel: string
}

function Toggle({ checked, onChange, onLabel, offLabel }: ToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={checked ? offLabel : onLabel}
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-teal' : 'bg-border-light'}`}
    >
      <span
        className={`absolute top-0.5 bottom-0.5 left-0.5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-[20px]' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

export function Settings() {
  const {
    expenses,
    notifications,
    markNotificationRead,
    user,
    updateProfile,
    preferences,
    updatePreference,
  } = useApp()

  // Profile editing
  const [editing, setEditing] = useState(false)
  const [draftName, setDraftName] = useState(user.name)
  const [draftEmail, setDraftEmail] = useState(user.email)
  const [profileError, setProfileError] = useState<string | null>(null)

  const startEdit = () => {
    setDraftName(user.name)
    setDraftEmail(user.email)
    setProfileError(null)
    setEditing(true)
  }

  const saveProfile = () => {
    const name = draftName.trim()
    const email = draftEmail.trim()
    if (!name) return setProfileError('El nombre no puede estar vacío')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setProfileError('Correo no válido')
    updateProfile({ name, email, avatar: name.charAt(0).toUpperCase() })
    setEditing(false)
  }

  // CSV export
  const exportCsv = () => {
    const header = ['Tipo', 'Fecha', 'Descripción', 'Categoría', 'Monto']
    const rows = expenses.map(e => [
      e.type === 'income' ? 'Ingreso' : 'Gasto',
      e.date,
      `"${e.description.replace(/"/g, '""')}"`,
      e.type === 'income' ? '' : CATEGORY_LABELS[e.category],
      e.amount.toFixed(2),
    ])
    const csv = '﻿' + [header, ...rows].map(r => r.join(';')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'fin-campus-gastos.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  // Delete account (two-step confirmation)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const deleteAccount = () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    Object.keys(localStorage)
      .filter(k => k.startsWith('fina-campus'))
      .forEach(k => localStorage.removeItem(k))
    window.location.reload()
  }

  return (
    <div className="p-5 lg:p-7 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy">Ajustes</h1>
        <p className="text-sm text-muted mt-1">Personaliza tu experiencia</p>
      </div>

      {/* Profile */}
      <div className="bg-surface border border-border rounded-2xl p-5 mb-6">
        <h2 className="text-[15px] font-semibold text-navy mb-4">Perfil</h2>

        {editing ? (
          <form
            onSubmit={e => {
              e.preventDefault()
              saveProfile()
            }}
            noValidate
            className="space-y-4"
          >
            <div>
              <label htmlFor="profile-name" className="block text-xs font-medium text-muted mb-1">Nombre</label>
              <input
                id="profile-name"
                type="text"
                value={draftName}
                onChange={e => setDraftName(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-surface text-navy focus:outline-none focus:border-teal"
              />
            </div>
            <div>
              <label htmlFor="profile-email" className="block text-xs font-medium text-muted mb-1">Correo</label>
              <input
                id="profile-email"
                type="email"
                value={draftEmail}
                onChange={e => setDraftEmail(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-surface text-navy focus:outline-none focus:border-teal"
              />
            </div>
            {profileError && (
              <p role="alert" className="text-xs font-medium text-coral">{profileError}</p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-teal text-white text-sm font-semibold hover:bg-teal/90 transition-colors border-none cursor-pointer"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-navy hover:bg-border-light transition-colors bg-transparent cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-teal to-purple flex items-center justify-center text-2xl font-bold text-white shrink-0">
              {user.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg font-semibold text-navy">{user.name}</div>
              <div className="text-sm text-muted truncate">{user.email}</div>
            </div>
            <button
              onClick={startEdit}
              className="text-[11px] text-teal font-medium hover:underline bg-transparent border-none cursor-pointer shrink-0"
            >
              Editar perfil →
            </button>
          </div>
        )}
      </div>

      {/* Preferences */}
      <div className="bg-surface border border-border rounded-2xl p-5 mb-6">
        <h2 className="text-[15px] font-semibold text-navy mb-4">Preferencias</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border-light">
            <div>
              <div className="text-sm font-medium text-navy">Moneda</div>
              <div className="text-xs text-muted">Moneda predeterminada para montos</div>
            </div>
            <select
              value={preferences.currency}
              onChange={e => updatePreference('currency', e.target.value)}
              aria-label="Moneda"
              className="px-3 py-1.5 border border-border rounded-lg text-sm bg-surface text-navy focus:outline-none focus:border-teal cursor-pointer"
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border-light">
            <div>
              <div className="text-sm font-medium text-navy">Modo oscuro</div>
              <div className="text-xs text-muted">Usar tema oscuro en la aplicación</div>
            </div>
            <Toggle
              checked={preferences.darkMode}
              onChange={value => updatePreference('darkMode', value)}
              onLabel="Activar modo oscuro"
              offLabel="Desactivar modo oscuro"
            />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <div className="text-sm font-medium text-navy">Notificaciones</div>
              <div className="text-xs text-muted">Recibir alertas de presupuestos y deudas</div>
            </div>
            <Toggle
              checked={preferences.notificationsEnabled}
              onChange={value => updatePreference('notificationsEnabled', value)}
              onLabel="Activar notificaciones"
              offLabel="Desactivar notificaciones"
            />
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-surface border border-border rounded-2xl p-5 mb-6">
        <h2 className="text-[15px] font-semibold text-navy mb-4">Notificaciones</h2>
        <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="text-center py-6 text-sm text-muted">Sin notificaciones</div>
          ) : (
            notifications.map(n => (
              <button
                key={n.id}
                type="button"
                onClick={() => !n.read && markNotificationRead(n.id)}
                className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border-none cursor-pointer transition-colors ${
                  n.read ? 'bg-surface hover:bg-border-light' : 'bg-amber-light/30 hover:bg-amber-light/50'
                }`}
              >
                <div className={`w-2 h-2 mt-2 rounded-full shrink-0 ${NOTIFICATION_CHIP[n.type]}`} aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <div className={`text-sm text-navy ${n.read ? 'font-medium' : 'font-semibold'}`}>{n.title}</div>
                  <div className="text-xs text-muted mt-0.5">{n.message}</div>
                </div>
                <div className="text-[10px] text-muted">{formatShortDate(n.date)}</div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Data & Privacy */}
      <div className="bg-surface border border-border rounded-2xl p-5">
        <h2 className="text-[15px] font-semibold text-navy mb-4">Datos y privacidad</h2>
        <div className="space-y-3">
          <button
            type="button"
            onClick={exportCsv}
            className="w-full text-left flex items-center justify-between py-2 hover:bg-border-light rounded-lg px-3 transition-colors border-none bg-transparent cursor-pointer"
          >
            <div>
              <div className="text-sm font-medium text-navy">Exportar datos</div>
              <div className="text-xs text-muted">Descargar tus gastos en CSV</div>
            </div>
            <span className="text-teal text-sm font-medium">Exportar →</span>
          </button>
          <button
            type="button"
            onClick={deleteAccount}
            className="w-full text-left flex items-center justify-between py-2 hover:bg-border-light rounded-lg px-3 transition-colors border-none bg-transparent cursor-pointer"
          >
            <div>
              <div className="text-sm font-medium text-navy">Eliminar cuenta</div>
              <div className="text-xs text-muted">Borrar todos tus datos permanentemente</div>
            </div>
            <span className="text-coral text-sm font-medium">{confirmDelete ? '¿Confirmar?' : 'Eliminar →'}</span>
          </button>
          {confirmDelete && (
            <div className="rounded-xl bg-coral/10 border border-coral/30 p-4 text-sm text-navy" role="alert">
              <div className="font-semibold text-coral mb-1">¿Seguro que quieres eliminar tu cuenta?</div>
              <div className="text-muted text-xs mb-3">Esta acción borra todos tus datos y no se puede deshacer.</div>
              <button
                type="button"
                onClick={deleteAccount}
                className="px-4 py-2 rounded-lg bg-coral text-white text-sm font-semibold hover:bg-coral/90 transition-colors border-none cursor-pointer"
              >
                Confirmar y eliminar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}