import type { Expense, ExpenseCategory, Budget } from '../types'
import { addMoney, daysAgo, parseDateKey, splitInCents } from './money'

export type BudgetStatus = 'safe' | 'warning' | 'danger'

const BUDGET_BAR_COLORS: Record<BudgetStatus, string> = {
  safe: 'bg-teal',
  warning: 'bg-amber',
  danger: 'bg-coral',
}

const BUDGET_STATUS_LABELS: Record<BudgetStatus, string> = {
  safe: '● Saludable',
  warning: '● Cerca del límite',
  danger: '● Crítico',
}

const BUDGET_STATUS_TEXT_COLORS: Record<BudgetStatus, string> = {
  safe: 'text-green',
  warning: 'text-amber',
  danger: 'text-coral',
}

const AMOUNT_TEXT_COLORS: Record<Expense['type'], string> = {
  income: 'text-green',
  expense: 'text-coral',
}

let currencyCode = 'USD'

let currencyFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: currencyCode,
  minimumFractionDigits: 2,
})

/**
 * Switch the app-wide currency (e.g. from Settings). Kept module-level so
 * existing components keep using `formatCurrency` without threading a
 * currency prop through the tree; React re-renders after the setting change.
 */
export function setCurrency(code: string): void {
  if (code === currencyCode) return
  currencyCode = code
  currencyFormatter = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: code,
    minimumFractionDigits: 2,
  })
}

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount)
}

export function formatShortDate(dateStr: string): string {
  return parseDateKey(dateStr).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
}

export function formatDate(dateStr: string): string {
  const diff = daysAgo(dateStr)

  if (diff === 0) return 'Hoy'
  if (diff === 1) return 'Ayer'
  if (diff < 7) return `Hace ${diff} días`

  return formatShortDate(dateStr)
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 18) return 'Buenas tardes'
  return 'Buenas noches'
}

/**
 * Per-person amount when a shared total is split evenly (the smallest share).
 * Some people may owe one more cent so the shares add up exactly; see splitInCents.
 */
export function calculateSplit(total: number, participants: number): number {
  const shares = splitInCents(total, participants)
  return shares.length > 0 ? Math.min(...shares) : 0
}

/** Signed currency string, e.g. "-18,50 US$" for an expense. */
export function formatSignedCurrency(amount: number, type: Expense['type']): string {
  return `${type === 'income' ? '+' : '-'}${formatCurrency(amount)}`
}

export function getAmountTextColor(type: Expense['type']): string {
  return AMOUNT_TEXT_COLORS[type]
}

/** Total income and expenses across a set of expenses. */
export function getTotals(expenses: Expense[]) {
  return expenses.reduce(
    (acc, e) => {
      if (e.type === 'income') acc.income = addMoney(acc.income, e.amount)
      else acc.expense = addMoney(acc.expense, e.amount)
      return acc
    },
    { income: 0, expense: 0 },
  )
}

/** Total amount spent per category (expenses only). */
export function sumByCategory(expenses: Expense[]): Record<ExpenseCategory, number> {
  return expenses
    .filter(e => e.type === 'expense')
    .reduce((acc, e) => {
      acc[e.category] = addMoney(acc[e.category] || 0, e.amount)
      return acc
    }, {} as Record<ExpenseCategory, number>)
}

export function getBudgetStatus(pct: number): BudgetStatus {
  if (pct < 60) return 'safe'
  if (pct < 80) return 'warning'
  return 'danger'
}

export function getBudgetBarColor(status: BudgetStatus): string {
  return BUDGET_BAR_COLORS[status]
}

export function getBudgetStatusLabel(status: BudgetStatus): string {
  return BUDGET_STATUS_LABELS[status]
}

export function getBudgetStatusTextColor(status: BudgetStatus): string {
  return BUDGET_STATUS_TEXT_COLORS[status]
}

/** Usage summary for a budget: percentage used plus its status and bar color. */
export function getBudgetUsage(budget: Budget): { pct: number; status: BudgetStatus; barColor: string } {
  const pct = budget.limit > 0 ? Math.round((budget.spent / budget.limit) * 100) : 0
  const status = getBudgetStatus(pct)
  return { pct, status, barColor: getBudgetBarColor(status) }
}