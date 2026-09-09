import type { Budget } from '../types'

export const mockBudgets: Budget[] = [
  { id: 'b1', category: 'alimentacion', spent: 120, limit: 180, period: 'monthly' },
  { id: 'b2', category: 'transporte', spent: 45, limit: 80, period: 'monthly' },
  { id: 'b3', category: 'entretenimiento', spent: 75, limit: 100, period: 'monthly' },
  { id: 'b4', category: 'universidad', spent: 185, limit: 250, period: 'monthly' },
  { id: 'b5', category: 'otros', spent: 20, limit: 150, period: 'monthly' },
]
