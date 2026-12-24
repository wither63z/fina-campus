import { useState, useRef, useEffect, useCallback } from 'react'
import { X } from 'lucide-react'
import { CATEGORY_LABELS, CATEGORY_ICONS, type ExpenseCategory } from '../../types'
import { useApp } from '../../context/AppContext'
import { localDateKey, parseAmount } from '../../utils/money'

interface AddExpenseModalProps {
  open: boolean
  onClose: () => void
  /** Preselect the register type when the modal opens (quick actions). */
  initialType?: 'expense' | 'income'
}

const categories = Object.keys(CATEGORY_LABELS) as ExpenseCategory[]

export function AddExpenseModal({ open, onClose, initialType }: AddExpenseModalProps) {
  const { addExpense } = useApp()
  const [type, setType] = useState<'expense' | 'income'>(initialType ?? 'expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>('alimentacion')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const recordLabel = type === 'income' ? 'ingreso' : 'gasto'

  const handleClose = useCallback(() => {
    setSuccess(false)
    setAmount('')
    setDescription('')
    setError(null)
    setType(initialType ?? 'expense')
    setCategory('alimentacion')
    onClose()
  }, [onClose, initialType])

  useEffect(() => {
    if (open) {
      setType(initialType ?? 'expense')
      previousFocusRef.current = document.activeElement as HTMLElement
      // Focus the dialog after mount
      requestAnimationFrame(() => dialogRef.current?.focus())
    } else {
      previousFocusRef.current?.focus()
      setSuccess(false)
      setAmount('')
      setDescription('')
      setError(null)
    }
  }, [open, initialType])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation()
        handleClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, handleClose])

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseAmount(amount)
    if (!description.trim()) {
      setError('Describe el movimiento para poder identificarlo.')
      return
    }
    if (parsed === null) {
      setError('Ingresa un monto mayor a cero.')
      return
    }
    setError(null)

    try {
      await addExpense({
        amount: parsed,
        description: description.trim(),
        category,
        type,
        date: localDateKey(),
        icon: CATEGORY_ICONS[category],
      })

      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        setAmount('')
        setDescription('')
        onClose()
      }, 1200)
    } catch {
      setError('No se pudo guardar el registro. Inténtalo de nuevo.')
    }
  }

  const amountInputClass = `w-full pl-7 pr-3 py-2.5 border rounded-lg font-mono text-navy text-base focus:outline-none transition-colors bg-surface ${
    error ? 'border-coral focus:border-coral' : 'border-border focus:border-teal'
  }`

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={handleClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        className="bg-surface rounded-2xl w-full max-w-md p-6 shadow-xl outline-none"
        onClick={e => e.stopPropagation()}
      >
        {success ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3" aria-hidden="true">✅</div>
            <div className="text-lg font-semibold text-navy">Registrado correctamente</div>
            <div className="text-sm text-muted mt-1">Tu {recordLabel} ha sido guardado</div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 id="modal-title" className="text-lg font-semibold text-navy">Nuevo registro</h2>
              <button onClick={handleClose} className="text-muted hover:text-navy transition-colors bg-transparent border-none cursor-pointer" aria-label="Cerrar">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {/* Type toggle */}
              <div className="flex bg-border-light rounded-lg p-1" role="radiogroup" aria-label="Tipo de registro">
                <button
                  type="button"
                  role="radio"
                  aria-checked={type === 'expense'}
                  onClick={() => setType('expense')}
                  className={`flex-1 py-2 rounded-md text-sm font-medium border-none cursor-pointer transition-all ${
                    type === 'expense' ? 'bg-coral text-white' : 'bg-transparent text-muted'
                  }`}
                >
                  Gasto
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={type === 'income'}
                  onClick={() => setType('income')}
                  className={`flex-1 py-2 rounded-md text-sm font-medium border-none cursor-pointer transition-all ${
                    type === 'income' ? 'bg-green text-white' : 'bg-transparent text-muted'
                  }`}
                >
                  Ingreso
                </button>
              </div>

              {/* Amount */}
              <div>
                <label htmlFor="expense-amount" className="block text-xs font-medium text-muted mb-1.5">Monto</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted font-mono">$</span>
                  <input
                    id="expense-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0.00"
                    className={amountInputClass}
                    autoFocus
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="expense-description" className="block text-xs font-medium text-muted mb-1.5">Descripción</label>
                <input
                  id="expense-description"
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Ej: Restaurante universitario"
                  className="w-full px-3 py-2.5 border border-border rounded-lg text-navy text-sm focus:outline-none focus:border-teal transition-colors bg-surface"
                />
              </div>

              {/* Category */}
              {type === 'expense' && (
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">Categoría</label>
                  <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Categoría">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        role="radio"
                        aria-checked={category === cat}
                        onClick={() => setCategory(cat)}
                        className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-[11px] font-medium cursor-pointer transition-all ${
                          category === cat
                            ? 'border-teal bg-teal-light text-teal'
                            : 'border-border bg-surface text-muted hover:border-teal/30'
                        }`}
                      >
                        <span className="text-lg" aria-hidden="true">{CATEGORY_ICONS[cat]}</span>
                        {CATEGORY_LABELS[cat].slice(0, 6)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs font-medium text-coral -mt-1">{error}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-teal text-white rounded-lg text-sm font-semibold border-none cursor-pointer hover:bg-teal/90 transition-colors mt-2"
              >
                Registrar {recordLabel}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}