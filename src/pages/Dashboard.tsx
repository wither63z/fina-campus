import { HeroBalance } from '../components/dashboard/HeroBalance'
import { QuickStats } from '../components/dashboard/QuickStats'
import { ExpenseChart } from '../components/dashboard/ExpenseChart'
import { ActivityList } from '../components/dashboard/ActivityList'
import { BudgetPreview } from '../components/dashboard/BudgetPreview'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { formatCurrency } from '../utils/format'
import { addMoney } from '../utils/money'

export function Dashboard() {
  const { sharedExpenses, user } = useApp()
  const pending = sharedExpenses.filter(s => s.participants.some(p => !p.paid))

  return (
    <div className="p-5 lg:p-7">
      <HeroBalance />
      <QuickStats />

      <div className="mb-6">
        <ExpenseChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <ActivityList />

        {/* Shared expenses preview */}
        <div className="bg-surface border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15px] font-semibold text-navy">Gastos compartidos</h3>
            <Link to="/shared" className="text-xs text-teal font-medium no-underline hover:underline">Ver todos →</Link>
          </div>
          <div className="flex flex-col gap-3">
            {pending.slice(0, 3).map(expense => {
              const pendingAmount = expense.participants
                .filter(p => !p.paid && p.userId !== expense.paidBy)
                .reduce((sum, p) => addMoney(sum, p.share), 0)
              // Liquidado: se muestra la parte guardada del usuario (puede llevar un centavo de más).
              const myShare = expense.participants.find(p => p.userId === user.id)?.share ?? 0
              const isSettled = pendingAmount === 0
              return (
                <div key={expense.id} className="flex items-center gap-3 p-3 bg-border-light rounded-xl">
                  <div className="w-10 h-10 rounded-[10px] bg-surface flex items-center justify-center text-base shrink-0">
                    {expense.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold truncate">{expense.title}</div>
                    <div className="text-[11px] text-muted truncate">{expense.participants.length} personas</div>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${isSettled ? 'bg-green-light text-green' : 'bg-amber-light text-amber'}`}>
                      {isSettled ? 'Liquidado' : 'Pendiente'}
                    </span>
                  </div>
                  <div className={`font-mono text-sm font-semibold ${isSettled ? 'text-green' : 'text-amber'}`}>
                    {formatCurrency(isSettled ? myShare : pendingAmount)}
                  </div>
                </div>
              )
            })}
            {pending.length === 0 && (
              <div className="text-center py-8">
                <div className="text-3xl mb-2">✅</div>
                <div className="text-sm text-muted">Todo liquidado</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <BudgetPreview />
    </div>
  )
}
