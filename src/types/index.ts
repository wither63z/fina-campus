export type ExpenseCategory = 'alimentacion' | 'transporte' | 'universidad' | 'entretenimiento' | 'otros'

export interface Expense {
  id: string
  amount: number
  category: ExpenseCategory
  description: string
  date: string
  type: 'income' | 'expense'
  icon?: string
}

export interface Participant {
  userId: string
  name: string
  share: number
  paid: boolean
}

export interface SharedExpense {
  id: string
  title: string
  totalAmount: number
  paidBy: string
  paidByName: string
  participants: Participant[]
  date: string
  icon: string
}

/** Input for creating a shared expense; shares are computed by the service. */
export interface NewSharedExpense {
  title: string
  totalAmount: number
  paidBy: string
  paidByName: string
  participants: Array<{ userId: string; name: string }>
  date: string
  icon: string
}

export interface Budget {
  id: string
  category: ExpenseCategory
  spent: number
  limit: number
  period: 'monthly' | 'weekly'
}

export interface User {
  id: string
  name: string
  email: string
  avatar: string
}

export interface Notification {
  id: string
  type: 'warning' | 'info' | 'success' | 'error'
  title: string
  message: string
  read: boolean
  date: string
}

/** Tailwind chip/background token per notification type. */
export const NOTIFICATION_CHIP: Record<Notification['type'], string> = {
  warning: 'bg-amber',
  success: 'bg-green',
  error: 'bg-coral',
  info: 'bg-teal',
}

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  alimentacion: 'Alimentación',
  transporte: 'Transporte',
  universidad: 'Universidad',
  entretenimiento: 'Entretenimiento',
  otros: 'Otros',
}

export const CATEGORY_ICONS: Record<ExpenseCategory, string> = {
  alimentacion: '🍔',
  transporte: '🚌',
  universidad: '📚',
  entretenimiento: '🎮',
  otros: '📦',
}

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  alimentacion: '#DC4A3F',
  transporte: '#7C3AED',
  universidad: '#D97706',
  entretenimiento: '#22C55E',
  otros: '#0D9488',
}
