import { useEffect, useState, Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { Sidebar } from './components/layout/Sidebar'
import { TopBar, type QuickAction } from './components/layout/TopBar'
import { BottomNav } from './components/layout/BottomNav'
import { AddExpenseModal } from './components/layout/AddExpenseModal'
import { SplitExpenseModal } from './components/layout/SplitExpenseModal'

// Code-split route pages so charts (Recharts) only load when needed
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })))
const SharedExpenses = lazy(() => import('./pages/SharedExpenses').then(m => ({ default: m.SharedExpenses })))
const Budgets = lazy(() => import('./pages/Budgets').then(m => ({ default: m.Budgets })))
const History = lazy(() => import('./pages/History').then(m => ({ default: m.History })))
const Reports = lazy(() => import('./pages/Reports').then(m => ({ default: m.Reports })))
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })))

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-24" role="status">
      <div className="w-8 h-8 border-2 border-teal border-t-transparent rounded-full animate-spin" aria-label="Cargando" />
    </div>
  )
}

function NotFound() {
  return (
    <div className="p-5 lg:p-7 max-w-3xl">
      <div className="bg-surface border border-border rounded-2xl p-10 text-center">
        <div className="text-5xl mb-3" aria-hidden="true">🧭</div>
        <h1 className="text-2xl font-bold text-navy mb-1">Página no encontrada</h1>
        <p className="text-sm text-muted mb-6">La sección que buscas no existe o fue movida.</p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 bg-teal text-white rounded-lg text-sm font-semibold no-underline hover:bg-teal/90 transition-colors"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}

function Shell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeAction, setActiveAction] = useState<QuickAction | null>(null)
  const location = useLocation()

  // Scroll to top on navigation
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const closeModals = () => setActiveAction(null)

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-[260px] flex flex-col min-h-screen">
        <TopBar onMenuClick={() => setSidebarOpen(true)} onOpenAction={setActiveAction} />

        <main className="flex-1 pb-28 lg:pb-8">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/shared" element={<SharedExpenses />} />
              <Route path="/budgets" element={<Budgets />} />
              <Route path="/history" element={<History />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
      </div>

      <BottomNav />
      <AddExpenseModal
        open={activeAction === 'expense' || activeAction === 'income'}
        initialType={activeAction === 'income' ? 'income' : undefined}
        onClose={closeModals}
      />
      <SplitExpenseModal open={activeAction === 'shared'} onClose={closeModals} />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AppProvider>
  )
}