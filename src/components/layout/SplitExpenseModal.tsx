import { useEffect, useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { localDateKey, parseAmount, splitInCents, toCents } from '../../utils/money'
import { formatCurrency } from '../../utils/format'

interface SplitExpenseModalProps {
  open: boolean
  onClose: () => void
}

const KNOWN_FRIENDS = [
  { userId: 'u2', name: 'Jonathan' },
  { userId: 'u3', name: 'Anthony' },
  { userId: 'u4', name: 'María' },
  { userId: 'u5', name: 'Carlos' },
]

const ICON_OPTIONS = ['🧾', '🍕', '🎬', '🛒', '🎉', '📚']

export function SplitExpenseModal({ open, onClose }: SplitExpenseModalProps) {
  const { user, addSharedExpense } = useApp()
  const [title, setTitle] = useState('')
  const [total, setTotal] = useState('')
  const [icon, setIcon] = useState(ICON_OPTIONS[0])
  const [selected, setSelected] = useState<Record<string, string>>({})
  const [payerId, setPayerId] = useState(user.id)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)

  const participants = useMemo(() => {
    const names = Object.values(selected)
    return [
      { userId: user.id, name: user.name },
      ...KNOWN_FRIENDS.filter(f => names.includes(f.name)),
    ]
  }, [selected, user])

  const parsedTotal = parseAmount(total)
  const shares = parsedTotal !== null && participants.length > 1 ? splitInCents(parsedTotal, participants.length) : []
  const minShare = shares.length > 0 ? Math.min(...shares) : null
  const maxShare = shares.length > 0 ? Math.max(...shares) : null

  function reset() {
    setTitle('')
    setTotal('')
    setIcon(ICON_OPTIONS[0])
    setSelected({})
    setPayerId(user.id)
    setError(null)
    setSuccess(false)
  }

  useEffect(() => {
    if (open) {
      reset()
      requestAnimationFrame(() => dialogRef.current?.focus())
    }
  }, [open, user.id])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  function toggleFriend(friend: { userId: string; name: string }) {
    setSelected(prev => {
      const next = { ...prev }
      if (Object.values(next).includes(friend.name)) {
        const key = Object.keys(next).find(k => next[k] === friend.name)
        if (key) delete next[key]
        // Keep payer valid: if the removed friend was the payer, switch back to the user.
        if (payerId === friend.userId) setPayerId(user.id)
      } else {
        next[friend.userId] = friend.name
      }
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Describe el gasto compartido.')
      return
    }
    if (parsedTotal === null) {
      setError('Ingresa un monto total mayor a cero.')
      return
    }
    const friends = KNOWN_FRIENDS.filter(f => Object.values(selected).includes(f.name))
    if (friends.length === 0) {
      setError('Selecciona al menos a una persona para dividir el gasto.')
      return
    }
    if (toCents(parsedTotal) < participants.length) {
      setError(`El total debe ser de al menos ${formatCurrency(participants.length / 100)} para que nadie pague 0.`)
      return
    }
    setError(null)

    const payer = participants.find(p => p.userId === payerId) ?? { userId: user.id, name: user.name }
    try {
      await addSharedExpense({
        title: title.trim(),
        totalAmount: parsedTotal,
        paidBy: payer.userId,
        paidByName: payer.name,
        participants,
        date: localDateKey(),
        icon,
      })
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        onClose()
      }, 1200)
    } catch {
      setError('No se pudo registrar el gasto compartido.')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="split-modal-title"
        tabIndex={-1}
        className="bg-surface rounded-2xl w-full max-w-md p-6 shadow-xl outline-none max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {success ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3" aria-hidden="true">✅</div>
            <div className="text-lg font-semibold text-navy">Gasto compartido creado</div>
            <div className="text-sm text-muted mt-1">Se calculó cuánto debe cada persona</div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 id="split-modal-title" className="text-lg font-semibold text-navy">Nuevo gasto compartido</h2>
              <button onClick={onClose} className="text-muted hover:text-navy transition-colors bg-transparent border-none cursor-pointer" aria-label="Cerrar">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div className="bg-navy-deep rounded-xl p-4 text-white text-center">
                <div className="text-xs text-white/50 mb-1">{participants.length > 1 ? `${participants.length} personas` : 'Añade personas para dividir'}</div>
                <div className="font-mono text-xl font-semibold">
                  {minShare !== null && maxShare !== null
                    ? minShare === maxShare
                      ? `Cada uno paga ${minShare.toFixed(2)}`
                      : `Cada uno paga ${minShare.toFixed(2)} o ${maxShare.toFixed(2)}`
                    : '—'}
                </div>
              </div>

              {/* Title */}
              <div>
                <label htmlFor="split-title" className="block text-xs font-medium text-muted mb-1.5">Concepto</label>
                <input
                  id="split-title"
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Ej: Cena con amigos"
                  className="w-full px-3 py-2.5 border border-border rounded-lg text-navy text-sm focus:outline-none focus:border-teal transition-colors bg-surface"
                  autoFocus
                />
              </div>

              {/* Total */}
              <div>
                <label htmlFor="split-total" className="block text-xs font-medium text-muted mb-1.5">Total</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted font-mono">$</span>
                  <input
                    id="split-total"
                    type="number"
                    step="0.01"
                    min="0"
                    value={total}
                    onChange={e => setTotal(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-7 pr-3 py-2.5 border border-border rounded-lg font-mono text-navy text-base focus:outline-none focus:border-teal transition-colors bg-surface"
                  />
                </div>
              </div>

              {/* Icon */}
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">Icono</label>
                <div className="flex gap-2" role="radiogroup" aria-label="Icono">
                  {ICON_OPTIONS.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      role="radio"
                      aria-checked={icon === emoji}
                      onClick={() => setIcon(emoji)}
                      className={`w-10 h-10 rounded-lg border text-lg cursor-pointer transition-all ${
                        icon === emoji ? 'border-teal bg-teal-light' : 'border-border bg-surface hover:border-teal/30'
                      }`}
                    >
                      <span aria-hidden="true">{emoji}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* People */}
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">Quiénes participan</label>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-border-light">
                    <span className="w-8 h-8 rounded-full bg-teal text-white flex items-center justify-center text-xs font-semibold">{user.avatar}</span>
                    <span className="flex-1 text-sm font-medium text-navy">{user.name}</span>
                    <span className="text-[11px] font-semibold text-teal">Tú</span>
                  </div>
                  {KNOWN_FRIENDS.map(friend => {
                    const active = Object.values(selected).includes(friend.name)
                    return (
                      <button
                        key={friend.userId}
                        type="button"
                        onClick={() => toggleFriend(friend)}
                        aria-pressed={active}
                        className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                          active ? 'border-teal bg-teal-light' : 'border-border bg-surface hover:border-teal/30'
                        }`}
                      >
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white ${active ? 'bg-navy' : 'bg-border-light text-muted'}`}>
                          {friend.name.charAt(0)}
                        </span>
                        <span className="flex-1 text-sm font-medium text-navy">{friend.name}</span>
                        <span className={`text-xs font-semibold ${active ? 'text-teal' : 'text-muted'}`}>
                          {active ? '✓ Incluido' : 'Añadir'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Payer */}
              {participants.length > 1 && (
                <div>
                  <label htmlFor="split-payer" className="block text-xs font-medium text-muted mb-1.5">¿Quién pagó?</label>
                  <select
                    id="split-payer"
                    value={payerId}
                    onChange={e => setPayerId(e.target.value)}
                    className="w-full px-3 py-2.5 border border-border rounded-lg text-sm bg-surface text-navy focus:outline-none focus:border-teal cursor-pointer"
                  >
                    {participants.map(p => (
                      <option key={p.userId} value={p.userId}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs font-medium text-coral -mt-1">{error}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-teal text-white rounded-lg text-sm font-semibold border-none cursor-pointer hover:bg-teal/90 transition-colors mt-2"
              >
                Crear gasto compartido
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}