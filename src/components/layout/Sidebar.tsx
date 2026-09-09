import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Target, History, BarChart3, Settings } from 'lucide-react'
import { useApp } from '../../context/AppContext'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', section: 'Principal' },
  { to: '/shared', icon: Users, label: 'Gastos compartidos', section: 'Principal' },
  { to: '/budgets', icon: Target, label: 'Presupuestos', section: 'Principal' },
  { to: '/history', icon: History, label: 'Historial', section: 'Herramientas' },
  { to: '/reports', icon: BarChart3, label: 'Reportes', section: 'Herramientas' },
  { to: '/settings', icon: Settings, label: 'Ajustes', section: 'Sistema' },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user } = useApp()
  const sections = [...new Set(navItems.map(i => i.section))]

  return (
    <>
      {open && (
        <button
          className="fixed inset-0 bg-black/40 z-[25] lg:hidden cursor-default"
          onClick={onClose}
          aria-label="Cerrar menú"
        />
      )}
      <aside
        className={`
          fixed top-0 left-0 bottom-0 bg-navy-deep text-white z-30
          flex flex-col transition-transform duration-300
          lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{ width: '260px' }}
        aria-hidden={!open}
        inert={!open ? true : undefined}
      >
        <div className="flex items-center gap-2.5 px-5 py-7">
          <div className="w-9 h-9 bg-teal rounded-xl flex items-center justify-center text-sm font-bold">
            F
          </div>
          <span className="text-lg font-bold tracking-tight">
            Fina<span className="text-teal">Campus</span>
          </span>
        </div>

        <nav className="flex-1 flex flex-col gap-1 px-4">
          {sections.map(section => (
            <div key={section}>
              <div className="text-[10px] font-semibold uppercase tracking-[1.5px] text-white/25 px-3 pt-4 pb-2">
                {section}
              </div>
              {navItems.filter(i => i.section === section).map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                    transition-colors duration-150 no-underline
                    ${isActive
                      ? 'bg-teal/15 text-white'
                      : 'text-white/55 hover:bg-white/6 hover:text-white/80'}
                  `}
                >
                  <item.icon size={18} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="border-t border-white/8 p-4">
          <div className="flex items-center gap-2.5 p-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal to-purple flex items-center justify-center text-sm font-semibold">
              {user.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold truncate">{user.name}</div>
              <div className="text-[11px] text-white/40 truncate">{user.email}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
