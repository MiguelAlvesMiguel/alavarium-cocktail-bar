import { A_FOOT, A_MAIN, CROSS, LETTERS, LOGO_VB } from './logo'

// Garland for the Christmas version: a zigzag between the two edges of the A's thick stroke, a bulb on every turn.
const leftX = (y: number) => (y < 302 ? 198 - (y - 203) * 0.424 : 156 + (y - 302) * 0.402)
const rightX = (y: number) => 207 + (y - 203) * 0.426
const ROWS = [262, 318, 374, 430, 486, 540]
export const GARLAND: [number, number][] = ROWS.map((y, i) => [i % 2 ? rightX(y) - 14 : leftX(y) + 14, y])
const MIDS: [number, number][] = GARLAND.slice(0, -1).map(([x, y], i) => [(x + GARLAND[i + 1][0]) / 2, (y + GARLAND[i + 1][1]) / 2 + 9])
export const BULBS: [number, number][] = GARLAND.flatMap((p, i) => (MIDS[i] ? [p, MIDS[i]] : [p]))
export const BULB_COLORS = ['#ffcf5c', '#e5484d', '#3fbf7a', '#ffcf5c', '#fff3d6', '#e5484d', '#3fbf7a']

const wire = () => {
  let d = `M${GARLAND[0][0].toFixed(1)},${GARLAND[0][1]}`
  for (let i = 1; i < GARLAND.length; i++) {
    const [x0, y0] = GARLAND[i - 1], [x1, y1] = GARLAND[i]
    d += ` Q${((x0 + x1) / 2).toFixed(1)},${((y0 + y1) / 2 + 20).toFixed(1)} ${x1.toFixed(1)},${y1}`
  }
  return d
}

// One markup for the opening and for the hero, so the logo that lands is the logo that stays.
export function markSvg(id: string, natal: boolean, cls = ''): string {
  const letters = LETTERS.map((l, i) => `<path class="mk-l" data-i="${i}" d="${l.d}"/>`).join('')
  const natalBits = natal
    ? `<g class="mk-garland" clip-path="url(#${id}-a)"><path class="mk-wire" d="${wire()}" fill="none" stroke="#3a2a12" stroke-width="3.2" stroke-linecap="round" pathLength="1"/></g>
       <g class="mk-bulbs">${BULBS.map(([x, y], i) => `<g class="mk-bulb" style="--i:${i}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" fill="${BULB_COLORS[i % 7]}" opacity=".28"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8.5" fill="${BULB_COLORS[i % 7]}"/></g>`).join('')}</g>`
    : ''
  return `<svg class="mk ${natal ? 'mk-natal' : ''} ${cls}" viewBox="${LOGO_VB}" fill="#fff" overflow="visible" role="img" aria-label="Alavarium Cocktail &amp; Wine Bar">
    <defs><clipPath id="${id}-a"><path d="${A_MAIN}"/><path d="${A_FOOT}"/></clipPath></defs>
    <g class="mk-a"><path d="${A_MAIN}"/><path d="${A_FOOT}"/></g>
    <g class="mk-liq-wrap" clip-path="url(#${id}-a)"></g>
    ${natalBits}
    <g class="mk-x-wrap"><path class="mk-x" d="${CROSS}"/></g>
    <g class="mk-ls">${letters}</g>
  </svg>`
}
