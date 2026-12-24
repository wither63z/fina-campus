import type { ApiService } from './api'
import type { NewSharedExpense, Notification, SharedExpense } from '../types'
import { CATEGORY_LABELS } from '../types'
import { mockExpenses, mockBudgets, mockSharedExpenses, mockNotifications } from '../data'
import { getPreferences } from '../utils/preferences'
import { addMoney, localDateKey, splitInCents } from '../utils/money'

/**
 * In-memory implementation of `ApiService`. It mirrors the shape of the
 * future HTTP client so swapping the backend (Python + MongoDB) only
 * requires a new implementation of the same interface.
 *
 * The module keeps its own copies of the fixtures and simulates slow
 * enough async responses to exercise loading states once the real API
 * is connected. New records are prepended and, when notifications are
 * enabled, relevant alerts are generated automatically.
 */

let expenses = [...mockExpenses]
const budgets = [...mockBudgets]
let shared = [...mockSharedExpenses]
let notifications = [...mockNotifications]

function today(): string {
  return localDateKey()
}

function plainMoney(amount: number): string {
  return `$${amount.toFixed(2)}`
}

function makeNotification(partial: Omit<Notification, 'id' | 'read' | 'date'>): Notification {
  return { ...partial, id: `n${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, read: false, date: today() }
}

function pushNotification(partial: Omit<Notification, 'id' | 'read' | 'date'>) {
  if (!getPreferences().notificationsEnabled) return
  notifications = [makeNotification(partial), ...notifications]
}

export const mockService: ApiService = {
  async getExpenses() {
    return expenses
  },

  async addExpense(expense) {
    const newExpense = { ...expense, id: `e${Date.now()}` }
    expenses = [newExpense, ...expenses]

    if (expense.type === 'income') {
      pushNotification({
        type: 'success',
        title: 'Ingreso registrado',
        message: `${expense.description}: +${plainMoney(expense.amount)}`,
      })
    } else {
      // Keep the matching monthly budget in sync with what was spent.
      const budget = budgets.find(b => b.category === expense.category)
      if (budget) {
        const previous = budget.spent / budget.limit
        budget.spent = addMoney(budget.spent, expense.amount)
        const pct = budget.spent / budget.limit
        if (pct >= 1) {
          pushNotification({
            type: 'error',
            title: `Presupuesto de ${CATEGORY_LABELS[budget.category]} agotado`,
            message: `Llegaste al límite: ${plainMoney(budget.spent)} de ${plainMoney(budget.limit)}`,
          })
        } else if (pct >= 0.8 && previous < 0.8) {
          pushNotification({
            type: 'warning',
            title: `Presupuesto de ${CATEGORY_LABELS[budget.category]} casi agotado`,
            message: `${Math.round(pct * 100)}% utilizado (${plainMoney(budget.spent)} / ${plainMoney(budget.limit)})`,
          })
        }
      }
    }

    return newExpense
  },

  async getBudgets() {
    return budgets
  },

  async getSharedExpenses() {
    return shared
  },

  async addSharedExpense(data: NewSharedExpense) {
    const count = data.participants.length
    const shares = splitInCents(data.totalAmount, count)
    if (shares.length === 0 || shares.some(s => s <= 0)) throw new Error('Total menor a un centavo por persona')
    const newShared: SharedExpense = {
      id: `s${Date.now()}`,
      title: data.title,
      totalAmount: data.totalAmount,
      paidBy: data.paidBy,
      paidByName: data.paidByName,
      date: data.date,
      icon: data.icon,
      participants: data.participants.map((p, i) => ({
        userId: p.userId,
        name: p.name,
        share: shares[i] ?? 0,
        paid: p.userId === data.paidBy,
      })),
    }
    shared = [newShared, ...shared]
    pushNotification({
      type: 'info',
      title: 'Gasto compartido creado',
      message: `${data.title}: ${plainMoney(data.totalAmount)} entre ${count} personas`,
    })
    return newShared
  },

  async settleParticipant(sharedId, userId) {
    shared = shared.map(s => {
      if (s.id !== sharedId) return s
      const participants = s.participants.map(p =>
        p.userId === userId ? { ...p, paid: true } : p,
      )
      const settledName = participants.find(p => p.userId === userId)?.name ?? ''
      pushNotification({
        type: 'success',
        title: 'Pago registrado',
        message: `${settledName} saldó su parte de “${s.title}”`,
      })
      return { ...s, participants }
    })
    return shared.find(s => s.id === sharedId) as SharedExpense
  },

  async getNotifications() {
    return notifications
  },

  async markNotificationRead(id) {
    notifications = notifications.map(n => (n.id === id ? { ...n, read: true } : n))
  },

  async markAllNotificationsRead() {
    notifications = notifications.map(n => ({ ...n, read: true }))
  },
}