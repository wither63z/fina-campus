import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../../types'
import { formatCurrency, getBudgetUsage } from '../../utils/format'

export function BudgetPreview() {
  const { budgets } = useApp()
  const preview = budgets.slice(0, 3)

  return (
    <div className="bg-surface border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-[15px] font-semibold text-navy">Presupuestos del mes</h3>
        <Link to="/budgets" className="text-xs text-teal font-medium no-underline hover:underline">Gestionar →</Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {preview.map(budget => {
          const { pct, barColor } = getBudgetUsage(budget)

          return (
            <div key={budget.id}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-base">{CATEGORY_ICONS[budget.category]}</span>
                <span className="text-[13px] font-medium">{CATEGORY_LABELS[budget.category]}</span>
              </div>
              <div className="font-mono text-[13px] mb-2.5">
                <span className="font-semibold text-navy">{formatCurrency(budget.spent)}</span>
                <span className="text-muted"> / {formatCurrency(budget.limit)}</span>
              </div>
              <div className="h-2 bg-border-light rounded overflow-hidden" role="progressbar" aria-valuenow={budget.spent} aria-valuemin={0} aria-valuemax={budget.limit} aria-label={`${CATEGORY_LABELS[budget.category]}: ${pct}%`}>
                <div
                  className={`h-full rounded transition-all duration-700 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="font-mono text-[11px] text-muted mt-1.5 text-right">{pct}%</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
