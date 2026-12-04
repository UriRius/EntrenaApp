// Geometria SVG pura (mapa del cos). Provat a svgPath.test.ts.

/**
 * Reflecteix un camí SVG horitzontalment respecte d'una amplada (x → width − x).
 * Només ordres absolutes amb parells de coordenades (M, L, Q, C, S, T) i Z:
 * és el que fan servir els camins del mapa del cos.
 */
export function mirrorPath(d: string, width: number): string {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? []
  const out: string[] = []
  let isX = true
  for (const tok of tokens) {
    if (/[A-Za-z]/.test(tok)) {
      if (!/[MLQCSTZ]/.test(tok)) throw new Error(`mirrorPath: ordre no suportada «${tok}»`)
      out.push(tok)
      isX = true
      continue
    }
    const n = Number(tok)
    out.push(String(isX ? round(width - n) : n))
    isX = !isX
  }
  return out
    .join(' ')
    .replace(/ ([MLQCSTZ])/g, '$1')
    .replace(/([MLQCSTZ]) /g, '$1')
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000
}
