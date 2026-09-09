import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { CATEGORY_LABELS, type Expense, type ExpenseCategory } from '../types'
import { formatDate, formatSignedCurrency, getAmountTextColor } from '../utils/format'

type HistoryFilter = 'all' | 'expense' | 'income'

const FILTER_LABELS: Record<HistoryFilter, string> = {
  all: 'Todo',
  expense: 'Gastos',
  income: 'Ingresos',
}

function getBadgeClass(type: Expense['type'], category: ExpenseCategory): string {
  if (type === 'income') return 'bg-green-light text-green'
  switch (category) {
    case 'alimentacion': return 'bg-coral-light text-coral'
    case 'transporte': return 'bg-purple-light text-purple'
    case 'universidad': return 'bg-amber-light text-amber'
    case 'entretenimiento': return 'bg-green-light text-green'
    default: return 'bg-teal-light text-teal'
  }
}

export function History() {
  const { expenses } = useApp()
  const [filter, setFilter] = useState<HistoryFilter>('all')

  const filtered = expenses.filter(e => filter === 'all' || e.type === filter)

  return (
    <div className="p-5 lg:p-7 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy">Historial</h1>
        <p className="text-sm text-muted mt-1">Todos tus movimientos</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 bg-border-light rounded-xl p-1">
        {(['all', 'expense', 'income'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              filter === f ? 'bg-surface text-navy shadow-sm' : 'text-muted hover:text-navy'
            }`}
          >
            {FILTER_LABELS[f]}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex flex-col">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-2">📭</div>
            <div className="text-muted">No hay movimientos</div>
          </div>
        ) : (
          filtered.map(expense => (
            <div
              key={expense.id}
              className="flex items-center gap-3.5 py-3.5 border-b border-border-light last:border-b-0"
            >
              <div className="w-10 h-10 rounded-[10px] bg-border-light flex items-center justify-center text-base shrink-0">
                {expense.icon || '📦'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{expense.description}</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${getBadgeClass(expense.type, expense.category)}`}>
                    {expense.type === 'income' ? 'Ingreso' : CATEGORY_LABELS[expense.category]}
                  </span>
                  <span className="text-[11px] text-muted">{formatDate(expense.date)}</span>
                </div>
              </div>
              <div className={`font-mono text-sm font-semibold shrink-0 ${getAmountTextColor(expense.type)}`}>
                {formatSignedCurrency(expense.amount, expense.type)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}