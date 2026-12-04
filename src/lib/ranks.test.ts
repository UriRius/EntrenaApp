import { describe, expect, it } from 'vitest'
import {
  MUSCLE_GROUPS,
  RANKS,
  groupsWorked,
  muscleGroupOf,
  musclePoints,
  rankFor,
  rankUps,
  setPoints,
  standings,
  type ExerciseMuscles,
  type MuscleGroup,
} from './ranks'

// Exercicis reals del catàleg (ExerciseDB), amb els músculs tal com hi surten.
const CATALOG: Record<string, ExerciseMuscles> = {
  bench: { targetMuscles: ['pectorals'], secondaryMuscles: ['triceps', 'deltoids'] },
  squat: { targetMuscles: ['glutes'], secondaryMuscles: ['quadriceps', 'hamstrings', 'calves', 'core'] },
  curl: { targetMuscles: ['biceps'], secondaryMuscles: ['forearms'] },
  run: { targetMuscles: ['cardiovascular system'], secondaryMuscles: ['feet'] },
  weird: { targetMuscles: ['biceps'], secondaryMuscles: ['biceps', 'brachialis'] },
}
const musclesOf = (id: string) => CATALOG[id]
const set = (exerciseId: string, reps: number | null = 10) => ({ exerciseId, reps })

describe('muscleGroupOf', () => {
  it('agrupa els noms del catàleg', () => {
    expect(muscleGroupOf('pectorals')).toBe('chest')
    expect(muscleGroupOf('rear deltoids')).toBe('shoulders')
    expect(muscleGroupOf('rhomboids')).toBe('upperBack')
    expect(muscleGroupOf('obliques')).toBe('abs')
  })
  it('el que no és al mapa no puntua', () => {
    expect(muscleGroupOf('cardiovascular system')).toBeNull()
    expect(muscleGroupOf('hip flexors')).toBeNull()
  })
})

describe('setPoints', () => {
  it('1 punt al principal i ½ als secundaris', () => {
    const p = setPoints(CATALOG.bench)
    expect(p.get('chest')).toBe(1)
    expect(p.get('triceps')).toBe(0.5)
    expect(p.get('shoulders')).toBe(0.5)
    expect(p.size).toBe(3)
  })
  it('un grup puntua un sol cop per sèrie i el principal guanya', () => {
    const p = setPoints(CATALOG.weird)
    expect(p.get('biceps')).toBe(1)
    expect(p.size).toBe(1)
  })
})

describe('musclePoints', () => {
  it('suma les sèries comptades i ignora les buides', () => {
    const p = musclePoints([set('bench'), set('bench'), set('bench', 0), set('bench', null), set('curl')], musclesOf)
    expect(p.get('chest')).toBe(2)
    expect(p.get('triceps')).toBe(1)
    expect(p.get('biceps')).toBe(1)
    expect(p.get('forearms')).toBe(0.5)
  })
  it('el cardio no dona punts a cap grup', () => {
    expect(musclePoints([set('run')], musclesOf).size).toBe(0)
  })
})

describe('groupsWorked', () => {
  it('inclou principals i secundaris de les rutines', () => {
    const g = groupsWorked(['squat'], musclesOf)
    expect([...g].sort()).toEqual(['abs', 'calves', 'glutes', 'hamstrings', 'quads'])
  })
})

describe('rankFor', () => {
  it('sense punts no hi ha rang', () => {
    expect(rankFor(0)).toBeNull()
  })
  it('qualsevol punt ja és ferro', () => {
    expect(rankFor(0.5)?.key).toBe('iron')
  })
  it('el llindar exacte ja és el rang nou', () => {
    expect(rankFor(20)?.key).toBe('bronze')
    expect(rankFor(19.5)?.key).toBe('iron')
    expect(rankFor(100)?.key).toBe('gold')
  })
  it('progrés dins del rang', () => {
    const r = rankFor(75)!
    expect(r.key).toBe('silver')
    expect(r.nextMin).toBe(100)
    expect(r.progress).toBeCloseTo(0.5)
  })
  it('el rang màxim no té següent', () => {
    const r = rankFor(5000)!
    expect(r.key).toBe('legend')
    expect(r.nextMin).toBeNull()
    expect(r.progress).toBe(1)
  })
  it('9 rangs diferents i llindars creixents', () => {
    expect(new Set(RANKS.map(r => r.key)).size).toBe(9)
    for (let i = 1; i < RANKS.length; i++) expect(RANKS[i].min).toBeGreaterThan(RANKS[i - 1].min)
  })
})

describe('rankUps', () => {
  it('detecta les pujades, també el primer rang', () => {
    const before = new Map<MuscleGroup, number>([['chest', 19], ['biceps', 0]])
    const after = new Map<MuscleGroup, number>([['chest', 21], ['biceps', 2], ['triceps', 0]])
    expect(rankUps(before, after)).toEqual([
      { group: 'chest', from: 'iron', to: 'bronze' },
      { group: 'biceps', from: null, to: 'iron' },
    ])
  })
  it('sense canvi de rang no hi ha pujada', () => {
    const m = new Map<MuscleGroup, number>([['chest', 30]])
    expect(rankUps(m, new Map([['chest', 40]]))).toEqual([])
  })
})

describe('standings', () => {
  it('grups de les rutines i amb punts, de més a menys punts', () => {
    const points = new Map<MuscleGroup, number>([['biceps', 5], ['chest', 30], ['calves', 5]])
    const s = standings(points, new Set<MuscleGroup>(['chest', 'quads']))
    expect(s.map(x => x.group)).toEqual(['chest', 'biceps', 'calves', 'quads'])
    expect(s[3].rank).toBeNull()
  })
  it('l\'ordre de desempat cobreix tots els grups', () => {
    expect(new Set(MUSCLE_GROUPS).size).toBe(16)
  })
})
