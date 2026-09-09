import type { Expense } from '../types'

export const mockExpenses: Expense[] = [
  { id: 'e1', amount: 18.50, category: 'alimentacion', description: 'Restaurante universitario', date: '2026-09-08', type: 'expense', icon: '🍔' },
  { id: 'e2', amount: 25.00, category: 'transporte', description: 'Tarjeta de transporte', date: '2026-09-07', type: 'expense', icon: '🚌' },
  { id: 'e3', amount: 450.00, category: 'otros', description: 'Beca universitaria', date: '2026-09-03', type: 'income', icon: '💰' },
  { id: 'e4', amount: 65.00, category: 'universidad', description: 'Libros de texto', date: '2026-09-02', type: 'expense', icon: '📚' },
  { id: 'e5', amount: 9.99, category: 'entretenimiento', description: 'Suscripción streaming', date: '2026-09-01', type: 'expense', icon: '🎮' },
  { id: 'e6', amount: 12.00, category: 'alimentacion', description: 'Café y snacks', date: '2026-09-01', type: 'expense', icon: '☕' },
  { id: 'e7', amount: 35.00, category: 'transporte', description: 'Gasolina', date: '2026-08-30', type: 'expense', icon: '⛽' },
  { id: 'e8', amount: 120.00, category: 'universidad', description: 'Material de laboratorio', date: '2026-08-28', type: 'expense', icon: '🔬' },
  { id: 'e9', amount: 820.00, category: 'otros', description: 'Trabajo freelance', date: '2026-08-25', type: 'income', icon: '💻' },
  { id: 'e10', amount: 42.00, category: 'entretenimiento', description: 'Salida con amigos', date: '2026-08-24', type: 'expense', icon: '🎉' },
]
