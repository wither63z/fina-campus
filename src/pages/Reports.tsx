import { useApp } from '../context/AppContext'
import { formatCurrency, getTotals, sumByCategory } from '../utils/format'
import { CATEGORY_LABELS, CATEGORY_ICONS, type ExpenseCategory } from '../types'

interface SummaryCardProps {
  label: string
  value: string
  valueClassName: string
}

function SummaryCard({ label, value, valueClassName }: SummaryCardProps) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-5">
      <div className="text-xs uppercase tracking-[1.5px] text-muted mb-1">{label}</div>
      <div className={`font-mono text-2xl font-semibold ${valueClassName}`}>{value}</div>
    </div>
  )
}

export function Reports() {
  const { expenses } = useApp()

  const byCategory = sumByCategory(expenses)
  const { income: totalIncome, expense: totalExpense } = getTotals(expenses)
  const savingsRate = totalIncome > 0 ? Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100)) : 0

  return (
    <div className="p-5 lg:p-7 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy">Reportes</h1>
        <p className="text-sm text-muted mt-1">Resumen financiero del mes</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <SummaryCard label="Ingresos totales" value={formatCurrency(totalIncome)} valueClassName="text-green" />
        <SummaryCard label="Gastos totales" value={formatCurrency(totalExpense)} valueClassName="text-coral" />
        <SummaryCard label="Balance" value={formatCurrency(totalIncome - totalExpense)} valueClassName="text-navy" />
        <SummaryCard label="Ahorro" value={`${savingsRate}%`} valueClassName="text-teal" />
      </div>

      {/* Category breakdown */}
      <div className="bg-surface border border-border rounded-2xl p-5">
        <h2 className="text-[15px] font-semibold text-navy mb-4">Por categoría</h2>
        <div className="flex flex-col gap-3">
          {(Object.keys(byCategory) as ExpenseCategory[])
            .sort((a, b) => byCategory[b] - byCategory[a])
            .map(cat => (
              <div key={cat} className="flex items-center gap-3 py-2">
                <div className="w-8 h-8 rounded-lg bg-border-light flex items-center justify-center text-base shrink-0">
                  {CATEGORY_ICONS[cat]}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-navy">{CATEGORY_LABELS[cat]}</div>
                  <div className="text-xs text-muted">{formatCurrency(byCategory[cat])}</div>
                </div>
                <div className="font-mono text-sm font-semibold text-coral">{formatCurrency(byCategory[cat])}</div>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}