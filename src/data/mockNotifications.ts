import type { Notification } from '../types'

export const mockNotifications: Notification[] = [
  { id: 'n1', type: 'warning', title: 'Presupuesto casi agotado', message: 'Entretenimiento: 75% utilizado ($75 / $100)', read: false, date: '2026-09-08' },
  { id: 'n2', type: 'success', title: 'Ingreso registrado', message: 'Beca universitaria: +$450.00', read: false, date: '2026-09-03' },
  { id: 'n3', type: 'info', title: 'Deuda pendiente', message: 'Jonathan te debe $36 por la cena', read: false, date: '2026-09-06' },
  { id: 'n4', type: 'warning', title: 'Presupuesto cerca del límite', message: 'Alimentación: 66% utilizado ($120 / $180)', read: true, date: '2026-09-07' },
]
