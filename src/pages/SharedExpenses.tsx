import { useState } from 'react'
import { Check } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatCurrency, formatDate } from '../utils/format'
import { addMoney } from '../utils/money'

export function SharedExpenses() {
  const { sharedExpenses, settleParticipant } = useApp()
  const [settlingId, setSettlingId] = useState<string | null>(null)

  async function handleSettle(expenseId: string, userId: string) {
    setSettlingId(`${expenseId}:${userId}`)
    try {
      await settleParticipant(expenseId, userId)
    } finally {
      setSettlingId(null)
    }
  }

  return (
    <div className="p-5 lg:p-7 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy">Gastos compartidos</h1>
        <p className="text-sm text-muted mt-1">Controla quién debe y quién ya pagó</p>
      </div>

      {sharedExpenses.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl text-center py-14">
          <div className="text-4xl mb-3" aria-hidden="true">🤝</div>
          <div className="text-sm font-medium text-navy mb-1">Sin gastos compartidos</div>
          <p className="text-xs text-muted">Crea uno con el botón “Añadir” para dividir un gasto con tus amigos.</p>
        </div>
      ) : (
      <div className="flex flex-col gap-4">
        {sharedExpenses.map(expense => {
          const others = expense.participants.filter(p => p.userId !== expense.paidBy)
          const pendingCount = others.filter(p => !p.paid).length
          const isSettled = pendingCount === 0
          // Shares come from the expense itself: with leftover cents some people owe 0,01 more.
          const pendingShares = [...new Set(others.filter(p => !p.paid).map(p => p.share))]

          return (
            <div key={expense.id} className="bg-surface border border-border rounded-2xl p-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-border-light flex items-center justify-center text-xl shrink-0">
                    {expense.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-navy">{expense.title}</div>
                    <div className="text-xs text-muted">{formatDate(expense.date)}</div>
                  </div>
                </div>
                <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${isSettled ? 'bg-green-light text-green' : 'bg-amber-light text-amber'}`}>
                  {isSettled ? '✓ Liquidado' : `${pendingCount} pendiente${pendingCount > 1 ? 's' : ''}`}
                </span>
              </div>

              {/* Total + payer */}
              <div className="flex items-center justify-between p-3 bg-border-light rounded-xl mb-4">
                <div className="text-sm">
                  <span className="text-muted">Total: </span>
                  <span className="font-mono font-semibold text-navy">{formatCurrency(expense.totalAmount)}</span>
                  <span className="text-muted"> · {expense.participants.length} personas</span>
                </div>
                <div className="text-xs text-muted">
                  Pagó: <span className="font-medium text-navy">{expense.paidByName}</span>
                </div>
              </div>

              {/* Participants */}
              <div className="flex flex-col gap-2">
                {expense.participants.map(participant => {
                  const owes = participant.userId !== expense.paidBy
                  return (
                    <div key={participant.userId} className="flex items-center gap-3 py-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white shrink-0 ${
                        participant.userId === expense.paidBy ? 'bg-teal' : 'bg-navy-deep'
                      }`}>
                        {participant.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">
                          {participant.name}
                          {participant.userId === expense.paidBy && (
                            <span className="text-[11px] text-teal ml-2 font-semibold">Pagó</span>
                          )}
                        </div>
                        <div className="text-xs text-muted">
                          {participant.userId === expense.paidBy
                            ? 'Le deben'
                            : participant.paid ? 'Pagó su parte' : 'Debe su parte'}
                        </div>
                      </div>
                      <div className="font-mono text-sm font-semibold text-navy">{formatCurrency(participant.share)}</div>
                      {owes && participant.paid && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-green-light text-green">
                          <Check size={11} />
                          Pagado
                        </span>
                      )}
                      {owes && !participant.paid && (
                        <button
                          type="button"
                          onClick={() => handleSettle(expense.id, participant.userId)}
                          disabled={settlingId === `${expense.id}:${participant.userId}`}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border border-teal text-teal hover:bg-teal-light disabled:opacity-60 cursor-pointer transition-colors bg-transparent"
                        >
                          {settlingId === `${expense.id}:${participant.userId}` ? (
                            <span className="w-3 h-3 border-[1.5px] border-teal border-t-transparent rounded-full animate-spin" aria-label="Procesando" />
                          ) : (
                            <Check size={11} />
                          )}
                          {settlingId === `${expense.id}:${participant.userId}` ? 'Guardando' : 'Marcar pago'}
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Owed summary */}
              {!isSettled && (
                <div className="mt-4 p-3 bg-amber-light rounded-xl text-sm">
                  <span className="text-amber font-semibold">Saldo pendiente: </span>
                  <span className="font-mono font-semibold text-amber">
                    {formatCurrency(others.filter(p => !p.paid).reduce((s, p) => addMoney(s, p.share), 0))}
                  </span>
                  {pendingShares.length > 0 && (
                    <span className="text-amber">
                      {' · Cada uno debe '}
                      {pendingShares.length === 1
                        ? formatCurrency(pendingShares[0])
                        : `${formatCurrency(Math.min(...pendingShares))} o ${formatCurrency(Math.max(...pendingShares))}`}
                    </span>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
      )}
    </div>
  )
}
