// Ratxa 🔥. Pur i provat (streak.test.ts). Tot en hora local.
//
// Definicions (també explicades a la pantalla):
//  * Dia entrenat: un dia amb alguna sessió que té sèries comptades (reps > 0).
//  * Setmana: de dilluns a diumenge.
//  * Setmana complerta: hi has entrenat almenys tants dies diferents com dies tens marcats
//    al perfil. Si canvies un dia per un altre (dimarts en lloc de dilluns), també compta.
//  * Focs = dies entrenats de la setmana actual + els de les setmanes complertes seguides
//    just abans. La setmana actual no trenca mai la ratxa: es decideix quan s'acaba.
//  * Si una setmana passada no es va complir, la ratxa torna a començar la setmana següent.

/** Dies de la setmana com Date.getDay(): 0 = diumenge … 6 = dissabte. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Ordre de la setmana a la interfície: dilluns primer. */
export const WEEK_ORDER: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 0]

/** "1,3,5" → [1, 3, 5]. Ignora el que no sigui un dia vàlid; null o buit → []. */
export function parseWeekdays(text: string | null | undefined): Weekday[] {
  if (!text) return []
  const days = new Set<Weekday>()
  for (const part of text.split(',')) {
    const n = Number(part.trim())
    if (part.trim() !== '' && Number.isInteger(n) && n >= 0 && n <= 6) days.add(n as Weekday)
  }
  return WEEK_ORDER.filter(d => days.has(d))
}

/** [5, 1, 3] → "1,3,5"; cap dia → null. */
export function formatWeekdays(days: readonly number[]): string | null {
  const clean = parseWeekdays(days.join(','))
  return clean.length > 0 ? [...clean].sort((a, b) => a - b).join(',') : null
}

export function startOfDay(ts: number): number {
  const d = new Date(ts)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

/** Suma dies de calendari (respecta els canvis d'hora). */
export function addDays(ts: number, n: number): number {
  const d = new Date(ts)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime()
}

/** Dilluns a les 00:00 de la setmana que conté `ts`. */
export function weekStart(ts: number): number {
  const d = new Date(ts)
  return addDays(startOfDay(ts), -((d.getDay() + 6) % 7))
}

export interface WeekDayStatus {
  /** 00:00 del dia. */
  date: number
  weekday: Weekday
  planned: boolean
  trained: boolean
  today: boolean
  future: boolean
}

export interface Streak {
  /** Dies entrenats dins la ratxa actual. */
  fires: number
  /** Setmanes complertes seguides dins la ratxa (l'actual hi compta si ja s'ha complert). */
  weeks: number
  /** El màxim de focs que ha arribat a tenir mai la ratxa. */
  best: number
  thisWeek: {
    days: WeekDayStatus[]
    trained: number
    target: number
    complete: boolean
  }
}

/**
 * @param trainedAt  inici de cada sessió amb sèries comptades (pot haver-hi repetits)
 * @param plannedDays dies d'entrenament del perfil
 * @returns null si no hi ha cap dia marcat (no hi ha objectiu per mesurar).
 */
export function streak(trainedAt: readonly number[], plannedDays: readonly Weekday[], now: number): Streak | null {
  const planned = new Set(plannedDays)
  const target = planned.size
  if (target === 0) return null

  // Dies entrenats (sense repetits), agrupats per setmana. El futur no compta.
  const today = startOfDay(now)
  const days = new Set(trainedAt.filter(ts => ts <= now).map(startOfDay))
  const perWeek = new Map<number, number>()
  for (const d of days) perWeek.set(weekStart(d), (perWeek.get(weekStart(d)) ?? 0) + 1)

  const current = weekStart(now)
  const thisWeekTrained = perWeek.get(current) ?? 0

  // Ratxa actual: setmana actual + setmanes complertes seguides just abans.
  let fires = thisWeekTrained
  let weeks = thisWeekTrained >= target ? 1 : 0
  for (let w = addDays(current, -7); ; w = addDays(w, -7)) {
    const n = perWeek.get(w) ?? 0
    if (n < target) break
    fires += n
    weeks++
  }

  // Millor ratxa: es recorren totes les setmanes, de la primera a l'actual.
  let best = 0
  if (days.size > 0) {
    let running = 0
    for (let w = weekStart(Math.min(...days)); w <= current; w = addDays(w, 7)) {
      const n = perWeek.get(w) ?? 0
      running += n
      best = Math.max(best, running)
      if (w < current && n < target) running = 0
    }
  }

  const weekDays: WeekDayStatus[] = []
  for (let i = 0; i < 7; i++) {
    const date = addDays(current, i)
    const weekday = new Date(date).getDay() as Weekday
    weekDays.push({
      date,
      weekday,
      planned: planned.has(weekday),
      trained: days.has(date),
      today: date === today,
      future: date > today,
    })
  }

  return {
    fires,
    weeks,
    best: Math.max(best, fires),
    thisWeek: { days: weekDays, trained: thisWeekTrained, target, complete: thisWeekTrained >= target },
  }
}
