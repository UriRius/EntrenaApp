import { describe, expect, it } from 'vitest'
import { addDays, formatWeekdays, parseWeekdays, streak, weekStart, type Weekday } from './streak'

// Calendari de referència (hora local): dilluns 30 de novembre de 2026.
const MON = new Date(2026, 10, 30).getTime()
const day = (offset: number, hour = 18) => new Date(2026, 10, 30 + offset, hour).getTime()
const MWF: Weekday[] = [1, 3, 5]

describe('parseWeekdays / formatWeekdays', () => {
  it('llegeix el que es guarda i ho torna en ordre de la setmana (dilluns primer)', () => {
    expect(parseWeekdays('5,1,3')).toEqual([1, 3, 5])
    expect(parseWeekdays('0,1')).toEqual([1, 0])
  })
  it('ignora valors invàlids', () => {
    expect(parseWeekdays('1,9,x,,3,3')).toEqual([1, 3])
    expect(parseWeekdays(null)).toEqual([])
  })
  it('es guarda ordenat i sense dies, null', () => {
    expect(formatWeekdays([5, 1, 3])).toBe('1,3,5')
    expect(formatWeekdays([])).toBeNull()
  })
})

describe('weekStart', () => {
  it('la setmana comença en dilluns', () => {
    expect(weekStart(day(0))).toBe(MON)
    expect(weekStart(day(6, 23))).toBe(MON) // diumenge
    expect(weekStart(day(7, 0))).toBe(addDays(MON, 7))
  })
  it('respecta el canvi d\'hora (29 de març de 2026)', () => {
    const sunday = new Date(2026, 2, 29, 12).getTime()
    expect(new Date(weekStart(sunday)).getDate()).toBe(23)
    expect(new Date(addDays(new Date(2026, 2, 23).getTime(), 7)).getDate()).toBe(30)
  })
})

describe('streak', () => {
  it('sense dies marcats no hi ha ratxa', () => {
    expect(streak([day(0)], [], day(0))).toBeNull()
  })

  it('cada dia entrenat de la setmana és un foc', () => {
    const s = streak([day(0), day(2)], MWF, day(3))!
    expect(s.fires).toBe(2)
    expect(s.weeks).toBe(0)
    expect(s.thisWeek.trained).toBe(2)
    expect(s.thisWeek.complete).toBe(false)
  })

  it('dues sessions el mateix dia compten un sol foc', () => {
    expect(streak([day(0, 9), day(0, 19)], MWF, day(0, 20))!.fires).toBe(1)
  })

  it('setmanes complertes seguides s\'acumulen', () => {
    const prev2 = [day(-14), day(-12), day(-10)]
    const prev1 = [day(-7), day(-5), day(-3)]
    const s = streak([...prev2, ...prev1, day(0)], MWF, day(1))!
    expect(s.fires).toBe(7)
    expect(s.weeks).toBe(2)
  })

  it('canviar un dia per un altre també completa la setmana', () => {
    const prev = [day(-6), day(-5), day(-3)] // dimarts, dimecres, divendres
    expect(streak(prev, MWF, day(0))!.fires).toBe(3)
  })

  it('una setmana passada incompleta trenca la ratxa', () => {
    const old = [day(-14), day(-12), day(-10)]
    const broken = [day(-7), day(-5)] // només 2 de 3
    const s = streak([...old, ...broken, day(0)], MWF, day(0))!
    expect(s.fires).toBe(1)
    expect(s.weeks).toBe(0)
    expect(s.best).toBe(5) // 3 + 2 abans d'acabar la setmana trencada
  })

  it('la setmana actual no trenca la ratxa fins que s\'acaba', () => {
    const prev = [day(-7), day(-5), day(-3)]
    const s = streak(prev, MWF, day(6, 22))! // diumenge sense haver entrenat
    expect(s.fires).toBe(3)
    expect(s.weeks).toBe(1)
  })

  it('la setmana actual compta com a complerta quan arriba a l\'objectiu', () => {
    const s = streak([day(0), day(2), day(4)], MWF, day(4))!
    expect(s.thisWeek.complete).toBe(true)
    expect(s.weeks).toBe(1)
  })

  it('els dies de més també són focs', () => {
    expect(streak([day(0), day(1), day(2), day(4)], MWF, day(5))!.fires).toBe(4)
  })

  it('una setmana sense entrenar (vacances) també trenca la ratxa', () => {
    const s = streak([day(-14), day(-12), day(-10)], MWF, day(1))!
    expect(s.fires).toBe(0)
    expect(s.best).toBe(3)
  })

  it('estat de cada dia de la setmana actual', () => {
    const s = streak([day(0)], MWF, day(2, 10))!
    const [mon, tue, wed, thu] = s.thisWeek.days
    expect(s.thisWeek.days.map(d => d.weekday)).toEqual([1, 2, 3, 4, 5, 6, 0])
    expect(mon).toMatchObject({ planned: true, trained: true, today: false, future: false })
    expect(tue).toMatchObject({ planned: false, trained: false })
    expect(wed).toMatchObject({ planned: true, trained: false, today: true, future: false })
    expect(thu.future).toBe(true)
  })

  it('les sessions futures (rellotge canviat) no compten', () => {
    expect(streak([day(3)], MWF, day(0))!.fires).toBe(0)
  })
})
