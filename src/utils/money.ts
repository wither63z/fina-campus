/**
 * Money and calendar helpers that work in whole cents and local dates.
 * Only type imports on purpose: pure functions, easy to test in isolation.
 */
import type { SharedExpense } from '../types'

/**
 * Converts an amount to whole cents (0.1 + 0.2 → 30, never 30.000000000000004).
 * toPrecision(15) removes binary noise first, so 1.005 → 101 and not 100, and halves
 * round away from zero on both signs (-1.005 → -101). Exact up to about 10^12.
 */
export function toCents(amount: number): number {
  const cents = Number((amount * 100).toPrecision(15))
  return Math.sign(cents) * Math.round(Math.abs(cents))
}

/** Converts whole cents back to an amount with at most two decimals. */
export function fromCents(cents: number): number {
  return cents / 100
}

/** Adds amounts in cents so repeated sums never drift (e.g. budget spent). */
export function addMoney(a: number, b: number): number {
  return fromCents(toCents(a) + toCents(b))
}

/** Sums a list of amounts exactly, in cents. */
export function sumMoney(amounts: readonly number[]): number {
  return fromCents(amounts.reduce((cents, amount) => cents + toCents(amount), 0))
}

/**
 * What other people still owe the user: unpaid shares of the shared expenses
 * the user paid. Shares of expenses someone else paid are not owed to the user.
 */
export function owedToUser(shared: readonly SharedExpense[], userId: string): number {
  return sumMoney(
    shared
      .filter(s => s.paidBy === userId)
      .flatMap(s => s.participants)
      .filter(p => !p.paid && p.userId !== userId)
      .map(p => p.share),
  )
}

/**
 * Splits `total` among `count` people so the shares add up EXACTLY to the total.
 * The leftover cents go one each to the first people in the list:
 * 10.00 / 3 → [3.34, 3.33, 3.33]. Returns [] for an invalid count or total.
 */
export function splitInCents(total: number, count: number): number[] {
  if (!Number.isInteger(count) || count <= 0 || !Number.isFinite(total) || total < 0) return []
  const cents = toCents(total)
  const base = Math.floor(cents / count)
  const leftover = cents - base * count
  return Array.from({ length: count }, (_, i) => fromCents(base + (i < leftover ? 1 : 0)))
}

/**
 * Reads a typed amount and rounds it to cents. Accepts what a number input can give
 * ("12.5", ".5", "1e2") and a decimal comma ("12,50").
 * Returns null when it is not a number or is below one cent.
 */
export function parseAmount(text: string): number | null {
  const clean = text.trim().replace(',', '.')
  if (!/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(clean)) return null
  const value = Number(clean)
  if (!Number.isFinite(value)) return null
  const cents = toCents(value)
  return cents >= 1 ? fromCents(cents) : null
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Today's date as YYYY-MM-DD in the user's time zone (toISOString would use UTC). */
export function localDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Parses YYYY-MM-DD as a LOCAL date (new Date('2026-12-24') would be UTC midnight). */
export function parseDateKey(key: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!match) return new Date(key)
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

/** Whole calendar days from `key` until today (0 = today, 1 = yesterday). */
export function daysAgo(key: string, now: Date = new Date()): number {
  const today = parseDateKey(localDateKey(now))
  return Math.round((today.getTime() - parseDateKey(key).getTime()) / 86_400_000)
}
