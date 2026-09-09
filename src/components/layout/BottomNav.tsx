import { NavLink } from 'react-router-dom'
import { Home, Users, Target, Settings } from 'lucide-react'

const items = [
  { to: '/', icon: Home, label: 'Inicio' },
  { to: '/shared', icon: Users, label: 'Compartidos' },
  { to: '/budgets', icon: Target, label: 'Presupuestos' },
  { to: '/settings', icon: Settings, label: 'Ajustes' },
]

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border flex justify-around py-2.5 pb-6 z-20 lg:hidden">
      {items.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `
            flex flex-col items-center gap-1 no-underline
            ${isActive ? 'text-teal' : 'text-muted'}
          `}
        >
          <item.icon size={20} />
          <span className="text-[10px] font-medium">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
