import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { CATEGORY_LABELS } from '../../types'
import { formatDate, formatSignedCurrency, getAmountTextColor } from '../../utils/format'

export function ActivityList() {
  const { expenses } = useApp()
  const recent = expenses.slice(0, 5)

  return (
    <div className="bg-surface border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[15px] font-semibold text-navy">Actividad reciente</h3>
        <Link to="/history" className="text-xs text-teal font-medium no-underline hover:underline">Ver todo →</Link>
      </div>
      <div className="flex flex-col">
        {recent.map(expense => (
          <div key={expense.id} className="flex items-center gap-3.5 py-3.5 border-b border-border-light last:border-b-0">
            <div className="w-10 h-10 rounded-[10px] bg-border-light flex items-center justify-center text-base shrink-0">
              {expense.icon || '📦'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{expense.description}</div>
              <div className="text-xs text-muted mt-0.5">{expense.type === 'income' ? 'Ingreso' : CATEGORY_LABELS[expense.category]}</div>
            </div>
            <div className="text-right shrink-0">
              <div className={`font-mono text-sm font-semibold ${getAmountTextColor(expense.type)}`}>
                {formatSignedCurrency(expense.amount, expense.type)}
              </div>
              <div className="text-[11px] text-muted mt-0.5">{formatDate(expense.date)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
