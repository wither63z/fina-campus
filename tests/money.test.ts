// Pruebas sin dependencias: node --test (Node 22.18+ entiende TypeScript sin instalar nada).
// Ejecutar con: npm test   (o TZ=America/Guayaquil npm test para las fechas)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addMoney, daysAgo, localDateKey, owedToUser, parseAmount, parseDateKey, splitInCents, sumMoney, toCents } from '../src/utils/money.ts'
import { mockSharedExpenses } from '../src/data/mockShared.ts'

const sumCents = (shares: number[]) => shares.reduce((s, x) => s + toCents(x), 0)

test('10,00 entre 3 suma exactamente 10,00 (antes daba 9,99)', () => {
  const shares = splitInCents(10, 3)
  assert.deepEqual(shares, [3.34, 3.33, 3.33])
  assert.equal(sumCents(shares), 1000)
  // La fórmula anterior: cada uno Math.round(10/3*100)/100 = 3,33 → total 9,99.
  assert.equal(3 * toCents(Math.round((10 / 3) * 100) / 100), 999)
})

test('cualquier total de 0,01 a 100,00 y de 1 a 12 personas suma exacto', () => {
  for (let cents = 1; cents <= 10_000; cents += 7) {
    for (let count = 1; count <= 12; count++) {
      const shares = splitInCents(cents / 100, count)
      assert.equal(shares.length, count)
      assert.equal(sumCents(shares), cents, `${cents / 100} entre ${count}`)
      const spread = toCents(Math.max(...shares)) - toCents(Math.min(...shares))
      assert.ok(spread <= 1, 'nadie paga más de un centavo de diferencia')
    }
  }
})

test('añadir o quitar personas recalcula sin perder centavos', () => {
  assert.equal(sumCents(splitInCents(25, 4)), 2500)
  assert.equal(sumCents(splitInCents(25, 3)), 2500)
  assert.deepEqual(splitInCents(25, 3), [8.34, 8.33, 8.33])
})

test('saldo cero y entradas inválidas', () => {
  assert.deepEqual(splitInCents(0, 3), [0, 0, 0])
  assert.deepEqual(splitInCents(10, 0), [])
  assert.deepEqual(splitInCents(10, 2.5), [])
  assert.deepEqual(splitInCents(-5, 2), [])
  assert.deepEqual(splitInCents(Number.NaN, 2), [])
})

test('los montos con decimales flotantes no se desvían', () => {
  assert.equal(addMoney(0.1, 0.2), 0.3)
  let spent = 0
  for (let i = 0; i < 100; i++) spent = addMoney(spent, 0.1)
  assert.equal(spent, 10)
})

test('parseAmount acepta coma o punto y rechaza lo inválido', () => {
  assert.equal(parseAmount('12.5'), 12.5)
  assert.equal(parseAmount('12,50'), 12.5)
  assert.equal(parseAmount(' 3 '), 3)
  assert.equal(parseAmount('10.555'), 10.56)
  // Lo que puede entregar un <input type="number">:
  assert.equal(parseAmount('.5'), 0.5)
  assert.equal(parseAmount('1e2'), 100)
  assert.equal(parseAmount('5.'), 5)
  for (const malo of ['', 'abc', '-5', '0', '0.001', '1e999', '.', 'e5', '1.2.3', '12,5,0']) {
    assert.equal(parseAmount(malo), null, `«${malo}» debe rechazarse`)
  }
})

test('fechas locales: a las 20:00 del 24 dic en Ecuador sigue siendo 24 dic', () => {
  const noche = new Date(2026, 11, 24, 20, 0)
  assert.equal(localDateKey(noche), '2026-12-24')
  assert.equal(parseDateKey('2026-12-24').getDate(), 24)
  assert.equal(daysAgo('2026-12-24', noche), 0)
  assert.equal(daysAgo('2026-12-23', noche), 1)
  if (process.env.TZ === 'America/Guayaquil') {
    // Lo que hacía la app: toISOString() usa UTC y adelanta la fecha un día.
    assert.equal(noche.toISOString().split('T')[0], '2026-12-25')
    assert.equal(new Date('2026-12-24').getDate(), 23)
  }
})

test('redondeo de medios centavos: 1,005 → 1,01 (antes 1,00)', () => {
  assert.equal(toCents(1.005), 101)
  assert.equal(Math.round(1.005 * 100), 100)
  assert.equal(parseAmount('1.005'), 1.01)
  assert.equal(toCents(-1.005), -101)
  assert.equal(toCents(-2.675), -268)
  assert.equal(toCents(2.675), 268)
  assert.equal(addMoney(100, -19.99), 80.01)
})

test('sumas exactas de muchos montos', () => {
  assert.equal(sumMoney([0.1, 0.2, 0.3]), 0.6)
  assert.equal(sumMoney(Array(10).fill(19.99)), 199.9)
  assert.equal(sumMoney([]), 0)
})

test('«Te deben» solo cuenta lo que otros deben de gastos que pagó el usuario', () => {
  const pago = (id: string, paidBy: string, participants: Array<[string, number, boolean]>) => ({
    id, title: id, totalAmount: 0, paidBy, paidByName: paidBy, date: '2026-12-01', icon: '',
    participants: participants.map(([userId, share, paid]) => ({ userId, name: userId, share, paid })),
  })
  const compartidos = [
    pago('cena', 'u1', [['u1', 3.34, true], ['u2', 3.33, false], ['u3', 3.33, true]]),
    pago('cine', 'u2', [['u1', 5, false], ['u2', 5, true], ['u3', 5, false]]),
  ]
  assert.equal(owedToUser(compartidos, 'u1'), 3.33)
  // La fórmula anterior sumaba también lo que u3 le debe a u2 en el cine.
  const anterior = compartidos.flatMap(s => s.participants).filter(p => !p.paid && p.userId !== 'u1').reduce((a, p) => a + p.share, 0)
  assert.equal(anterior, 8.33)
})

test('«Te deben» con los datos de ejemplo de la app', () => {
  const u1 = owedToUser(mockSharedExpenses, 'u1')
  const esperado = sumMoney(mockSharedExpenses.filter(s => s.paidBy === 'u1')
    .flatMap(s => s.participants).filter(p => !p.paid && p.userId !== 'u1').map(p => p.share))
  assert.equal(u1, esperado)
})
