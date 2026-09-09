import type { Expense, Budget, SharedExpense, NewSharedExpense, Notification } from '../types'

/**
 * Contract between the UI and whatever stores the data.
 *
 * `mockService` implements this against in-memory fixtures; a future
 * HTTP implementation (Python API + MongoDB) will expose the same
 * methods so the components don't change.
 */
export interface ApiService {
  getExpenses(): Promise<Expense[]>
  addExpense(expense: Omit<Expense, 'id'>): Promise<Expense>
  getBudgets(): Promise<Budget[]>
  getSharedExpenses(): Promise<SharedExpense[]>
  addSharedExpense(data: NewSharedExpense): Promise<SharedExpense>
  /** Mark one participant's share of a shared expense as paid. */
  settleParticipant(sharedId: string, userId: string): Promise<SharedExpense>
  getNotifications(): Promise<Notification[]>
  markNotificationRead(id: string): Promise<void>
  markAllNotificationsRead(): Promise<void>
}