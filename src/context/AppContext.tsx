import { createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode } from 'react'
import type { Expense, Budget, SharedExpense, NewSharedExpense, Notification, User } from '../types'
import { mockService } from '../services/mockService'
import { currentUser } from '../data'
import { getPreferences, updatePreferences, type UserPreferences } from '../utils/preferences'
import { setCurrency } from '../utils/format'

interface AppState {
  expenses: Expense[]
  budgets: Budget[]
  sharedExpenses: SharedExpense[]
  notifications: Notification[]
  user: User
  preferences: UserPreferences
  loading: boolean
}

interface AppContextType extends AppState {
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>
  addSharedExpense: (data: NewSharedExpense) => Promise<void>
  settleParticipant: (sharedId: string, userId: string) => Promise<void>
  markNotificationRead: (id: string) => Promise<void>
  markAllNotificationsRead: () => Promise<void>
  updatePreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void
  updateProfile: (patch: Partial<Pick<User, 'name' | 'email' | 'avatar'>>) => void
  unreadCount: number
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    expenses: [],
    budgets: [],
    sharedExpenses: [],
    notifications: [],
    user: { ...currentUser },
    preferences: getPreferences(),
    loading: true,
  })

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [expenses, budgets, sharedExpenses, notifications] = await Promise.all([
          mockService.getExpenses(),
          mockService.getBudgets(),
          mockService.getSharedExpenses(),
          mockService.getNotifications(),
        ])
        if (!cancelled) {
          setState(prev => ({ ...prev, expenses, budgets, sharedExpenses, notifications, loading: false }))
        }
      } catch {
        if (!cancelled) setState(prev => ({ ...prev, loading: false }))
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  // Keep currency formatting in sync with the module-level Intl formatter.
  useEffect(() => {
    setCurrency(state.preferences.currency)
  }, [state.preferences.currency])

  // Reflect dark mode on the <html> element.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.preferences.darkMode)
  }, [state.preferences.darkMode])

  const refreshBudgetsAndNotifications = useCallback(async () => {
    const [budgets, notifications] = await Promise.all([
      mockService.getBudgets(),
      mockService.getNotifications(),
    ])
    setState(prev => ({ ...prev, budgets, notifications }))
  }, [])

  const addExpense = useCallback(async (expense: Omit<Expense, 'id'>) => {
    const newExpense = await mockService.addExpense(expense)
    setState(prev => ({ ...prev, expenses: [newExpense, ...prev.expenses] }))
    await refreshBudgetsAndNotifications()
  }, [refreshBudgetsAndNotifications])

  const addSharedExpense = useCallback(async (data: NewSharedExpense) => {
    const newShared = await mockService.addSharedExpense(data)
    setState(prev => ({ ...prev, sharedExpenses: [newShared, ...prev.sharedExpenses] }))
    await refreshBudgetsAndNotifications()
  }, [refreshBudgetsAndNotifications])

  const settleParticipant = useCallback(async (sharedId: string, userId: string) => {
    const updated = await mockService.settleParticipant(sharedId, userId)
    setState(prev => ({
      ...prev,
      sharedExpenses: prev.sharedExpenses.map(s => (s.id === sharedId ? updated : s)),
    }))
    await refreshBudgetsAndNotifications()
  }, [refreshBudgetsAndNotifications])

  const markNotificationRead = useCallback(async (id: string) => {
    await mockService.markNotificationRead(id)
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => (n.id === id ? { ...n, read: true } : n)),
    }))
  }, [])

  const markAllNotificationsRead = useCallback(async () => {
    await mockService.markAllNotificationsRead()
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => ({ ...n, read: true })),
    }))
  }, [])

  const updatePreference = useCallback(<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    const prefs = updatePreferences({ [key]: value } as Partial<UserPreferences>)
    setState(prev => ({ ...prev, preferences: prefs }))
  }, [])

  const updateProfile = useCallback((patch: Partial<Pick<User, 'name' | 'email' | 'avatar'>>) => {
    setState(prev => ({ ...prev, user: { ...prev.user, ...patch } }))
  }, [])

  const unreadCount = useMemo(
    () => state.notifications.filter(n => !n.read).length,
    [state.notifications],
  )

  const value = useMemo(
    () => ({
      ...state,
      addExpense,
      addSharedExpense,
      settleParticipant,
      markNotificationRead,
      markAllNotificationsRead,
      updatePreference,
      updateProfile,
      unreadCount,
    }),
    [state, addExpense, addSharedExpense, settleParticipant, markNotificationRead, markAllNotificationsRead, updatePreference, updateProfile, unreadCount],
  )

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}