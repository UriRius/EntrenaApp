// Rangs per grup muscular (gamificació). Pur i provat (ranks.test.ts).
//
// Com es calcula (també s'explica a la pantalla):
//  * Cada sèrie comptada (reps > 0) suma 1 punt a cada grup muscular PRINCIPAL de
//    l'exercici i ½ punt a cada grup SECUNDARI, segons el catàleg (ExerciseDB).
//    Un grup només puntua un cop per sèrie (el principal guanya al secundari).
//  * Els punts s'acumulen per sempre: el rang només puja. Mesura la FEINA feta (sèries),
//    no la força: per això funciona amb qualsevol exercici del catàleg, també màquines.
//  * Rang = l'últim llindar superat. Amb 0 punts el grup no té rang (gris al mapa).

import type { SetRow } from './stats'

export type MuscleGroup =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'traps'
  | 'upperBack'
  | 'lats'
  | 'lowerBack'
  | 'glutes'
  | 'abductors'
  | 'quads'
  | 'adductors'
  | 'hamstrings'
  | 'calves'

/** Ordre de cap a peus (desempat a la llista). */
export const MUSCLE_GROUPS: readonly MuscleGroup[] = [
  'chest',
  'shoulders',
  'traps',
  'upperBack',
  'lats',
  'lowerBack',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'glutes',
  'abductors',
  'quads',
  'adductors',
  'hamstrings',
  'calves',
]

/** Músculs del catàleg → grup del mapa. El que no surt aquí (cardio, peus, flexors del maluc…) no puntua. */
const GROUP_OF: Record<string, MuscleGroup> = {
  pectorals: 'chest',
  deltoids: 'shoulders',
  'rear deltoids': 'shoulders',
  'rotator cuff': 'shoulders',
  biceps: 'biceps',
  brachialis: 'biceps',
  triceps: 'triceps',
  forearms: 'forearms',
  'wrist flexors': 'forearms',
  'wrist extensors': 'forearms',
  wrists: 'forearms',
  'grip muscles': 'forearms',
  hands: 'forearms',
  abdominals: 'abs',
  obliques: 'abs',
  core: 'abs',
  'serratus anterior': 'abs',
  trapezius: 'traps',
  'levator scapulae': 'traps',
  sternocleidomastoid: 'traps',
  'upper back': 'upperBack',
  rhomboids: 'upperBack',
  back: 'upperBack',
  'latissimus dorsi': 'lats',
  'erector spinae': 'lowerBack',
  glutes: 'glutes',
  abductors: 'abductors',
  quadriceps: 'quads',
  adductors: 'adductors',
  hamstrings: 'hamstrings',
  calves: 'calves',
  soleus: 'calves',
  'tibialis anterior': 'calves',
}

export function muscleGroupOf(muscle: string): MuscleGroup | null {
  return GROUP_OF[muscle] ?? null
}

export interface ExerciseMuscles {
  targetMuscles: readonly string[]
  secondaryMuscles: readonly string[]
}

export const TARGET_POINTS = 1
export const SECONDARY_POINTS = 0.5

/** Punts que dona UNA sèrie d'aquest exercici a cada grup. */
export function setPoints(e: ExerciseMuscles): Map<MuscleGroup, number> {
  const points = new Map<MuscleGroup, number>()
  for (const m of e.targetMuscles) {
    const g = muscleGroupOf(m)
    if (g) points.set(g, TARGET_POINTS)
  }
  for (const m of e.secondaryMuscles) {
    const g = muscleGroupOf(m)
    if (g && !points.has(g)) points.set(g, SECONDARY_POINTS)
  }
  return points
}

/** Punts acumulats per grup amb les sèries comptades. */
export function musclePoints(
  sets: readonly Pick<SetRow, 'exerciseId' | 'reps'>[],
  musclesOf: (exerciseId: string) => ExerciseMuscles,
): Map<MuscleGroup, number> {
  const perExercise = new Map<string, Map<MuscleGroup, number>>()
  const total = new Map<MuscleGroup, number>()
  for (const s of sets) {
    if (s.reps == null || s.reps <= 0) continue
    let pts = perExercise.get(s.exerciseId)
    if (!pts) {
      pts = setPoints(musclesOf(s.exerciseId))
      perExercise.set(s.exerciseId, pts)
    }
    for (const [g, p] of pts) total.set(g, (total.get(g) ?? 0) + p)
  }
  return total
}

/** Grups que treballen els exercicis donats (p. ex. els de les rutines), com a principal o secundari. */
export function groupsWorked(exerciseIds: readonly string[], musclesOf: (exerciseId: string) => ExerciseMuscles): Set<MuscleGroup> {
  const groups = new Set<MuscleGroup>()
  for (const id of exerciseIds) for (const g of setPoints(musclesOf(id)).keys()) groups.add(g)
  return groups
}

// ---------- Rangs ----------

export type RankKey = 'iron' | 'bronze' | 'silver' | 'gold' | 'ruby' | 'emerald' | 'diamond' | 'champion' | 'legend'

/**
 * Punts mínims de cada rang. Amb 3 dies per setmana un grup principal en fa uns 10 per
 * setmana: bronze en 2 setmanes, or en uns 2–3 mesos, llegenda en prop de 2 anys.
 */
export const RANKS: readonly { key: RankKey; min: number }[] = [
  { key: 'iron', min: 0 },
  { key: 'bronze', min: 20 },
  { key: 'silver', min: 50 },
  { key: 'gold', min: 100 },
  { key: 'ruby', min: 175 },
  { key: 'emerald', min: 275 },
  { key: 'diamond', min: 400 },
  { key: 'champion', min: 600 },
  { key: 'legend', min: 900 },
]

export interface RankInfo {
  index: number
  key: RankKey
  min: number
  /** Punts on comença el rang següent (null si ja és el màxim). */
  nextMin: number | null
  /** 0–1 dins del rang actual (1 al màxim). */
  progress: number
}

/** null = sense rang (0 punts). */
export function rankFor(points: number): RankInfo | null {
  if (!(points > 0)) return null
  let index = 0
  for (let i = 0; i < RANKS.length; i++) if (points >= RANKS[i].min) index = i
  const { key, min } = RANKS[index]
  const nextMin = RANKS[index + 1]?.min ?? null
  const progress = nextMin == null ? 1 : (points - min) / (nextMin - min)
  return { index, key, min, nextMin, progress }
}

export interface RankUp {
  group: MuscleGroup
  from: RankKey | null
  to: RankKey
}

/** Grups que han pujat de rang entre dos recomptes (p. ex. abans i després d'una sessió). */
export function rankUps(before: ReadonlyMap<MuscleGroup, number>, after: ReadonlyMap<MuscleGroup, number>): RankUp[] {
  const ups: RankUp[] = []
  for (const g of MUSCLE_GROUPS) {
    const a = rankFor(before.get(g) ?? 0)
    const b = rankFor(after.get(g) ?? 0)
    if (b && (!a || b.index > a.index)) ups.push({ group: g, from: a?.key ?? null, to: b.key })
  }
  return ups
}

export interface GroupStanding {
  group: MuscleGroup
  points: number
  rank: RankInfo | null
}

/**
 * Classificació: els grups de les rutines i els que tenen punts, de més a menys punts
 * (en empat, de cap a peus).
 */
export function standings(points: ReadonlyMap<MuscleGroup, number>, inRoutines: ReadonlySet<MuscleGroup>): GroupStanding[] {
  return MUSCLE_GROUPS.filter(g => inRoutines.has(g) || (points.get(g) ?? 0) > 0)
    .map(g => ({ group: g, points: points.get(g) ?? 0, rank: rankFor(points.get(g) ?? 0) }))
    .sort((a, b) => b.points - a.points || MUSCLE_GROUPS.indexOf(a.group) - MUSCLE_GROUPS.indexOf(b.group))
}
