import { describe, expect, it } from 'vitest'
import { mirrorPath } from './svgPath'

describe('mirrorPath', () => {
  it('reflecteix les x i deixa les y', () => {
    expect(mirrorPath('M10,20 L30,40 Z', 120)).toBe('M110 20L90 40Z')
  })
  it('corbes: cada parell és (x, y)', () => {
    expect(mirrorPath('M0,0 Q10,5 20,0 C1,2 3,4 5,6', 100)).toBe('M100 0Q90 5 80 0C99 2 97 4 95 6')
  })
  it('decimals', () => {
    expect(mirrorPath('M59.5,146 L60,1.25', 120)).toBe('M60.5 146L60 1.25')
  })
  it('dues vegades torna l\'original', () => {
    const d = 'M44,49 Q52,47 59,49 L59,73 Z'
    expect(mirrorPath(mirrorPath(d, 120), 120)).toBe(mirrorPath(mirrorPath('M44 49Q52 47 59 49L59 73Z', 120), 120))
  })
  it('rebutja ordres relatives (no es poden reflectir així)', () => {
    expect(() => mirrorPath('m10,20 l5,5', 120)).toThrow()
  })
})
