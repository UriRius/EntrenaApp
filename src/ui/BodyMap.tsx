// Mapa del cos pintat per rangs. La geometria és a bodyMapPaths.ts.
import Svg, { Path } from 'react-native-svg'

import type { MuscleGroup } from '@/lib/ranks'
import { mirrorPath } from '@/lib/svgPath'
import { colors } from '@/theme/tokens'

import { BACK, BACK_LINES, BODY_H, BODY_W, FRONT, FRONT_LINES, type BodyPart } from './bodyMapPaths'

/** Les peces amb `mirror` es dupliquen (esquerra + dreta) un sol cop, en carregar el mòdul. */
function expand(parts: readonly BodyPart[]): { group: MuscleGroup | null; d: string }[] {
  return parts.flatMap(p => (p.mirror ? [p, { group: p.group, d: mirrorPath(p.d, BODY_W) }] : [p]))
}
const SIDES = {
  front: { parts: expand(FRONT), lines: FRONT_LINES },
  back: { parts: expand(BACK), lines: BACK_LINES },
}

export function BodyMap({
  side,
  width,
  colorOf,
}: {
  side: 'front' | 'back'
  width: number
  /** Color de cada grup (el del seu rang, o «sense rang»). */
  colorOf: (group: MuscleGroup) => string
}) {
  const { parts, lines } = SIDES[side]
  return (
    <Svg width={width} height={(width * BODY_H) / BODY_W} viewBox={`0 0 ${BODY_W} ${BODY_H}`}>
      {parts.map((p, i) => (
        <Path
          key={i}
          d={p.d}
          fill={p.group ? colorOf(p.group) : colors.map.neutral}
          stroke={colors.surface}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      ))}
      {lines.map((d, i) => (
        <Path key={`l${i}`} d={d} stroke={colors.surface} strokeWidth={1.2} fill="none" />
      ))}
    </Svg>
  )
}
