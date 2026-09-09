import type { SharedExpense } from '../types'

export const mockSharedExpenses: SharedExpense[] = [
  {
    id: 's1',
    title: 'Cena con amigos',
    totalAmount: 36,
    paidBy: 'u1',
    paidByName: 'William',
    participants: [
      { userId: 'u1', name: 'William', share: 12, paid: true },
      { userId: 'u2', name: 'Jonathan', share: 12, paid: false },
      { userId: 'u3', name: 'Anthony', share: 12, paid: false },
    ],
    date: '2026-09-06',
    icon: '🍕',
  },
  {
    id: 's2',
    title: 'Cine del viernes',
    totalAmount: 34,
    paidBy: 'u2',
    paidByName: 'Jonathan',
    participants: [
      { userId: 'u1', name: 'William', share: 8.50, paid: true },
      { userId: 'u2', name: 'Jonathan', share: 8.50, paid: true },
      { userId: 'u4', name: 'María', share: 8.50, paid: true },
      { userId: 'u5', name: 'Carlos', share: 8.50, paid: true },
    ],
    date: '2026-09-05',
    icon: '🎬',
  },
  {
    id: 's3',
    title: 'Supermercado compartido',
    totalAmount: 48,
    paidBy: 'u1',
    paidByName: 'William',
    participants: [
      { userId: 'u1', name: 'William', share: 24, paid: true },
      { userId: 'u2', name: 'Jonathan', share: 24, paid: false },
    ],
    date: '2026-09-04',
    icon: '🛒',
  },
]
