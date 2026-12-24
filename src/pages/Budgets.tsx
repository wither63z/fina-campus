import { useApp } from '../context/AppContext'
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../types'
import { formatCurrency, getBudgetUsage, getBudgetStatusLabel, getBudgetStatusTextColor } from '../utils/format'
import { sumMoney } from '../utils/money'

export function Budgets() {
  const { budgets } = useApp()
  const totalSpent = sumMoney(budgets.map(b => b.spent))
  const totalLimit = sumMoney(budgets.map(b => b.limit))
  const totalPct = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0

  return (
    <div className="p-5 lg:p-7 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy">Presupuestos</h1>
        <p className="text-sm text-muted mt-1">Controla tus límites de gasto por categoría</p>
      </div>

      {/* Overall summary */}
      <div className="bg-navy-deep rounded-2xl p-6 text-white mb-6">
        <div className="text-xs uppercase tracking-[1.5px] opacity-50 mb-2">Presupuesto total</div>
        <div className="font-mono text-3xl font-semibold mb-3">{formatCurrency(totalSpent)} <span className="text-base opacity-50">/ {formatCurrency(totalLimit)}</span></div>
        <div className="h-2 bg-white/10 rounded overflow-hidden" role="progressbar" aria-valuenow={totalSpent} aria-valuemin={0} aria-valuemax={totalLimit} aria-label={`Presupuesto total: ${totalPct}% utilizado`}>
          <div
            className="h-full bg-teal rounded transition-all duration-700"
            style={{ width: `${totalPct}%` }}
          />
        </div>
      </div>

      {/* Budget list */}
      <div className="flex flex-col gap-4">
        {budgets.map(budget => {
          const { pct, status, barColor } = getBudgetUsage(budget)
          const remaining = budget.limit - budget.spent
          const remainingColor = getBudgetStatusTextColor(status)

          return (
            <div key={budget.id} className="bg-surface border border-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-border-light flex items-center justify-center text-lg shrink-0">
                    {CATEGORY_ICONS[budget.category]}
                  </div>
                  <div>
                    <div className="font-medium text-navy">{CATEGORY_LABELS[budget.category]}</div>
                    <div className="text-xs text-muted">{budget.period === 'monthly' ? 'Mensual' : 'Semanal'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm font-semibold text-navy">
                    {formatCurrency(budget.spent)} <span className="text-muted">/ {formatCurrency(budget.limit)}</span>
                  </div>
                  <div className={`text-[11px] font-medium ${remainingColor}`}>
                    {remaining > 0 ? `${formatCurrency(remaining)} restantes` : 'Límite alcanzado'}
                  </div>
                </div>
              </div>
              <div className="h-2.5 bg-border-light rounded overflow-hidden" role="progressbar" aria-valuenow={budget.spent} aria-valuemin={0} aria-valuemax={budget.limit} aria-label={`${CATEGORY_LABELS[budget.category]}: ${pct}% utilizado`}>
                <div className={`h-full rounded transition-all duration-700 ${barColor}`} style={{ width: `${Math.min(pct, 100)}%` }} />
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="font-mono text-[11px] text-muted">{pct}% utilizado</span>
                <span className={`font-mono text-[11px] font-semibold ${remainingColor}`}>
                  {getBudgetStatusLabel(status)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
