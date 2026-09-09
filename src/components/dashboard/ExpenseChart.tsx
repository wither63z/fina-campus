import { Link } from 'react-router-dom'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { useApp } from '../../context/AppContext'
import { CATEGORY_LABELS, CATEGORY_COLORS, type ExpenseCategory } from '../../types'
import { formatCurrency, sumByCategory } from '../../utils/format'

export function ExpenseChart() {
  const { expenses } = useApp()

  const expensesByCategory = sumByCategory(expenses)

  const total = Object.values(expensesByCategory).reduce((s, v) => s + v, 0)

  const data = (Object.keys(expensesByCategory) as ExpenseCategory[])
    .map(cat => ({
      name: CATEGORY_LABELS[cat],
      value: expensesByCategory[cat],
      color: CATEGORY_COLORS[cat],
      pct: Math.round((expensesByCategory[cat] / total) * 100),
    }))
    .sort((a, b) => b.value - a.value)

  return (
    <div className="bg-surface border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-[15px] font-semibold text-navy">Gastos por categoría</h3>
        <Link to="/reports" className="text-xs text-teal font-medium no-underline hover:underline">Ver detalle →</Link>
      </div>
      <div className="flex items-center gap-5 max-sm:flex-col">
        {/* Donut */}
        <div className="relative w-40 h-40 shrink-0 mx-auto sm:mx-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={72}
                dataKey="value"
                stroke="none"
                paddingAngle={2}
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12, fontFamily: 'JetBrains Mono' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-xl font-semibold text-navy">{formatCurrency(total)}</span>
            <span className="text-[11px] text-muted font-medium">Total</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2.5 flex-1">
          {data.map(item => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-sm shrink-0" style={{ background: item.color }} />
                <span className="text-[13px] font-medium text-navy">{item.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[13px] font-medium" style={{ color: item.color }}>{item.pct}%</span>
                <span className="font-mono text-[12px] text-muted w-14 text-right">{formatCurrency(item.value)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
