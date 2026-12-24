import { TrendingUp } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { formatCurrency, getTotals } from '../../utils/format'
import { addMoney } from '../../utils/money'

export function HeroBalance() {
  const { expenses } = useApp()

  const { income, expense: spent } = getTotals(expenses)
  const balance = addMoney(income, -spent)

  return (
    <div className="bg-navy-deep rounded-2xl p-8 text-white flex items-center justify-between mb-6 max-lg:flex-col max-lg:items-start max-lg:gap-5 max-lg:p-6">
      <div>
        <div className="text-xs font-medium uppercase tracking-[1.5px] opacity-50 mb-1.5">Tu saldo</div>
        <div className="font-mono text-[42px] font-semibold tracking-[-1.5px] leading-none mb-3">
          {formatCurrency(balance)}
        </div>
        <span className="inline-flex items-center gap-1.5 bg-green/20 text-green-300 px-3 py-1 rounded-full text-[13px] font-medium">
          <TrendingUp size={14} />
          {balance >= 0 ? 'Saldo positivo' : 'Gastando más de lo que ingresas'}
        </span>
      </div>
      <div className="flex items-center gap-6 max-lg:w-full max-lg:justify-around">
        <div className="w-px self-stretch bg-white/10 max-lg:hidden" />
        <div className="text-center">
          <div className="font-mono text-2xl font-semibold text-green-300">{formatCurrency(income)}</div>
          <div className="text-xs opacity-50 font-medium mt-0.5">Ingresos</div>
        </div>
        <div className="w-px self-stretch bg-white/10 max-lg:hidden" />
        <div className="text-center">
          <div className="font-mono text-2xl font-semibold text-red-300">{formatCurrency(spent)}</div>
          <div className="text-xs opacity-50 font-medium mt-0.5">Gastos</div>
        </div>
      </div>
    </div>
  )
}
