// Geometria del mapa del cos (dibuix propi, estilitzat). Dades pures: cap import de React Native.
// Marc de 120 × 260, centre a x = 60. Les peces amb `mirror` es dibuixen a l'esquerra i
// es reflecteixen a la dreta (src/lib/svgPath.ts). Ordres absolutes només (M, L, Q, C, Z).
import type { MuscleGroup } from '@/lib/ranks'

export const BODY_W = 120
export const BODY_H = 260

export interface BodyPart {
  /** null = part neutra (cap, mans, genolls…), sense rang. */
  group: MuscleGroup | null
  d: string
  mirror?: boolean
}

const HEAD = 'M60,4 C66.5,4 71,9.5 71,17 C71,25 66,31 60,31 C54,31 49,25 49,17 C49,9.5 53.5,4 60,4 Z'
const NECK = 'M54.5,28 L54.5,39 Q60,42 65.5,39 L65.5,28 Q60,33 54.5,28 Z'
const HAND = 'M18.5,136 Q23.5,135 24.5,141 Q24.5,150 19.5,152 Q14.5,151 14,145 Q14,138 18.5,136 Z'
const FOREARM = 'M21,103 Q27,101 31,104 Q30,118 25,133 Q20,135 16,132 Q15,118 21,103 Z'
const UPPER_ARM = 'M25,73 Q29,68 35,65 Q37,74 35,85 Q32,96 28,100 Q22,98 21,90 Q21,80 25,73 Z'
const DELTOID = 'M39,46 Q29,46 25,55 Q23,63 25,71 Q29,66 34,63 Q38,58 42,49 Z'
const KNEE = 'M41,189 Q47,186 53,189 Q54,195 47,197 Q41,195 41,189 Z'
const FOOT = 'M41,243 Q46,241 51,243 L52,252 Q46,255 39,253 Q38,248 41,243 Z'

export const FRONT: readonly BodyPart[] = [
  { group: null, d: HEAD },
  { group: null, d: NECK },
  { group: null, d: HAND, mirror: true },
  { group: null, d: KNEE, mirror: true },
  { group: null, d: FOOT, mirror: true },
  { group: null, d: 'M46,121 Q53,123.5 60,124 Q67,123.5 74,121 L72,129 Q66,135 60,139 Q54,135 48,129 Z' },
  { group: 'traps', d: 'M55,35 Q51,41 40,45 L50,47 Q55,45 57,41 Z', mirror: true },
  { group: 'shoulders', d: DELTOID, mirror: true },
  { group: 'chest', d: 'M44,49 Q52,47 59,49 L59,73 Q51,78 43,75 Q37,70 37,63 Q39,55 44,49 Z', mirror: true },
  { group: 'biceps', d: UPPER_ARM, mirror: true },
  { group: 'forearms', d: FOREARM, mirror: true },
  { group: 'abs', d: 'M51,78 L69,78 L68.5,117 Q60,121 51.5,117 Z' },
  { group: 'abs', d: 'M43,78 Q46,79 49,79 L50,117 Q46.5,118 44,119 Q42,104 42,92 Q41.5,84 43,78 Z', mirror: true },
  { group: 'abductors', d: 'M42,121.5 Q44.5,123 46,126 Q43,131 39.5,137 Q39,128 42,121.5 Z', mirror: true },
  { group: 'quads', d: 'M47,130 Q50,132.5 51.5,137 Q50,146 50,155 Q51,166 54.5,176 Q51,186 45,186 Q39,178 38,164 Q37,148 40,139 Q43,132 47,130 Z', mirror: true },
  { group: 'adductors', d: 'M54,139 Q57,141 59.5,143.5 L59.5,152 Q57.5,162 55.5,170 Q53,160 52.5,150 Q52.5,143 54,139 Z', mirror: true },
  { group: 'calves', d: 'M40,199 Q45,197 49,200 Q51,213 49,228 Q47,238 45,240 Q41,236 39,226 Q37,211 40,199 Z', mirror: true },
]

/** Línies de detall (separació dels abdominals). */
export const FRONT_LINES: readonly string[] = ['M60,78 L60,119', 'M51,88 L69,88', 'M51,98 L69,98', 'M51.5,108 L68.5,108']

export const BACK: readonly BodyPart[] = [
  { group: null, d: HEAD },
  { group: null, d: NECK },
  { group: null, d: HAND, mirror: true },
  { group: null, d: KNEE, mirror: true },
  { group: null, d: FOOT, mirror: true },
  { group: 'traps', d: 'M60,30 Q57,38 41,45 Q52,49 56,60 L60,82 L64,60 Q68,49 79,45 Q63,38 60,30 Z' },
  { group: 'shoulders', d: DELTOID, mirror: true },
  { group: 'upperBack', d: 'M43,50 Q50,53 54,61 L57,79 Q49,80 43,76 Q38,69 38,61 Q39,55 43,50 Z', mirror: true },
  { group: 'lats', d: 'M38,80 Q47,83 56,83 Q55,95 50,104 Q47,110 45,116 Q41,108 39,98 Q37,89 38,80 Z', mirror: true },
  { group: 'lowerBack', d: 'M58.5,85 L58.5,121 L48,121 Q48,116 50,110 Q55,98 58.5,85 Z', mirror: true },
  { group: 'triceps', d: UPPER_ARM, mirror: true },
  { group: 'forearms', d: FOREARM, mirror: true },
  { group: 'abductors', d: 'M41.5,120 Q45,118 48,123 Q45,127 41,133 Q40,127 41.5,120 Z', mirror: true },
  { group: 'glutes', d: 'M47,125 Q53,123 59,126 L59,150 Q52,156 45,153 Q39,147 40,138 Q42,130 47,125 Z', mirror: true },
  { group: 'hamstrings', d: 'M41,158 Q48,158 55,158 Q57,172 54,185 Q49,189 44,186 Q40,174 41,158 Z', mirror: true },
  { group: 'calves', d: 'M40,196 Q47,192 53,197 Q54,211 51,225 Q48,235 45,236 Q40,230 39,218 Q38,204 40,196 Z', mirror: true },
]

export const BACK_LINES: readonly string[] = ['M60,82 L60,121']
