import { useApp } from '../../context/AppContext'
import { formatCurrency, getTotals } from '../../utils/format'

export function QuickStats() {
  const { expenses, budgets, sharedExpenses, user } = useApp()

  const { income: totalIncome, expense: totalSpent } = getTotals(expenses)
  const budgetsOk = budgets.filter(b => b.limit > 0 && (b.spent / b.limit) < 0.8).length
  const owed = sharedExpenses
    .flatMap(s => s.participants)
    .filter(p => !p.paid && p.userId !== user.id)
    .reduce((s, p) => s + p.share, 0)

  const stats = [
    { icon: '💸', label: 'Gastos del mes', value: formatCurrency(totalSpent), bg: 'bg-coral-light' },
    { icon: '💰', label: 'Ingresos', value: formatCurrency(totalIncome), bg: 'bg-green-light' },
    { icon: '🎯', label: 'Presupuestos OK', value: `${budgetsOk}/${budgets.length}`, bg: 'bg-teal-light' },
    { icon: '👥', label: 'Te deben', value: formatCurrency(owed), bg: 'bg-purple-light' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map(stat => (
        <div key={stat.label} className="bg-surface border border-border rounded-xl p-5 flex items-center gap-3.5">
          <div className={`w-10 h-10 rounded-[10px] ${stat.bg} flex items-center justify-center text-lg shrink-0`}>
            {stat.icon}
          </div>
          <div>
            <div className="font-mono text-lg font-semibold leading-none mb-1">{stat.value}</div>
            <div className="text-xs text-muted font-medium">{stat.label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
