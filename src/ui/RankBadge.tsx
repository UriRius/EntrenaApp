// Insígnia de rang (SVG propi). Cada rang té forma i color diferents; a partir de plata
// porta ales, i de diamant amunt, corona. Només colors de tokens.
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg'

import { RANKS, type RankKey } from '@/lib/ranks'
import { mirrorPath } from '@/lib/svgPath'
import { colors } from '@/theme/tokens'

const S = 64 // marc de 64 × 64
const C = { x: 32, y: 34 }

function polygon(sides: number, r: number, rotationDeg = -90): string {
  const pts: string[] = []
  for (let i = 0; i < sides; i++) {
    const a = ((rotationDeg + (360 / sides) * i) * Math.PI) / 180
    pts.push(`${(C.x + r * Math.cos(a)).toFixed(2)},${(C.y + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join(' L')} Z`
}

function star(points: number, outer: number, inner: number, cx = C.x, cy = C.y): string {
  const pts: string[] = []
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = ((-90 + (180 / points) * i) * Math.PI) / 180
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join(' L')} Z`
}

const SHAPES: Record<RankKey, string> = {
  iron: 'M32,13 L52,49 L12,49 Z',
  bronze: 'M32,12 L48,18 L48,33 Q48,47 32,55 Q16,47 16,33 L16,18 Z',
  silver: 'M32,11 L50,34 L32,57 L14,34 Z',
  gold: polygon(5, 20),
  ruby: polygon(6, 19),
  emerald: polygon(8, 19, -112.5),
  diamond: 'M22,20 L42,20 L51,31 L32,55 L13,31 Z',
  champion: star(6, 22, 13),
  legend: polygon(24, 17),
}

/** Facetes (línies clares) per donar volum a algunes formes. */
const FACETS: Partial<Record<RankKey, string>> = {
  silver: 'M32,11 L32,57 M14,34 L50,34',
  diamond: 'M13,31 L51,31 M22,20 L27,31 L32,55 L37,31 L42,20 M32,20 L27,31 M32,20 L37,31',
  ruby: 'M32,15 L32,53',
}

// Ala esquerra (la dreta és el mirall). Dues mides.
const WING_SMALL = 'M17,30 Q8,28 4,19 Q10,23 15,23 Q8,18 8,11 Q13,18 19,21 Z'
const WING_BIG = 'M16,32 Q5,32 1,22 Q7,26 12,26 Q4,20 3,11 Q9,18 14,20 Q8,12 10,4 Q15,14 20,20 Z'
const CROWN = 'M23,13 L24,4 L28.5,9 L32,2 L35.5,9 L40,4 L41,13 Z'

export function RankBadge({ rank, size = 44 }: { rank: RankKey | null; size?: number }) {
  if (!rank) {
    return (
      <Svg width={size} height={size} viewBox={`0 0 ${S} ${S}`}>
        <Circle cx={C.x} cy={C.y} r={16} fill={colors.map.unranked} opacity={0.5} stroke={colors.faint} strokeWidth={2} strokeDasharray="4 3" />
      </Svg>
    )
  }
  const tier = RANKS.findIndex(r => r.key === rank)
  const c = colors.rank[rank]
  const id = `rank-${rank}`
  const wing = tier >= 5 ? WING_BIG : tier >= 2 ? WING_SMALL : null
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${S} ${S}`}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={c.light} />
          <Stop offset="0.45" stopColor={c.fill} />
          <Stop offset="1" stopColor={c.dark} />
        </LinearGradient>
      </Defs>
      {wing ? (
        <G>
          <Path d={wing} fill={`url(#${id})`} stroke={c.dark} strokeWidth={1} strokeLinejoin="round" />
          <Path d={mirrorPath(wing, S)} fill={`url(#${id})`} stroke={c.dark} strokeWidth={1} strokeLinejoin="round" />
        </G>
      ) : null}
      {tier >= 6 ? <Path d={CROWN} fill={colors.rank.gold.fill} stroke={colors.rank.gold.dark} strokeWidth={1} strokeLinejoin="round" /> : null}
      <Path d={SHAPES[rank]} fill={`url(#${id})`} stroke={c.dark} strokeWidth={2} strokeLinejoin="round" />
      {FACETS[rank] ? <Path d={FACETS[rank]} stroke={c.light} strokeWidth={1} opacity={0.6} fill="none" /> : null}
      {rank === 'legend' ? <Circle cx={C.x} cy={C.y} r={12} fill="none" stroke={c.light} strokeWidth={1.5} opacity={0.8} /> : null}
      <Path d={star(5, 7, 3)} fill={c.light} stroke={c.dark} strokeWidth={0.8} strokeLinejoin="round" />
    </Svg>
  )
}
