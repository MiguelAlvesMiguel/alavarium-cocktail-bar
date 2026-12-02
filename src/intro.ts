import { CROSS_C, LETTERS } from './logo'
import { markSvg } from './mark'
import { startSnow } from './snow'

// The full-screen opening. Plays once per page load of the homepage: a reload plays it again, in-app navigation never
// does (module flag in memory, nothing stored). Two versions share the stage:
//   normal   the A is poured like a drink, the × drops in like the garnish, the lettering goes round the rim,
//            then the dark drains away and the mark lands in the hero.
//   natal    snow falls, the A stands up like a tree, the garland lights up bulb by bulb, the × comes down as the star.
let played = false

const SVGNS = 'http://www.w3.org/2000/svg'
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const done = (a: Animation) => a.finished.catch(() => undefined)
const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) => {
  const n = document.createElementNS(SVGNS, tag)
  for (const k in attrs) n.setAttribute(k, String(attrs[k]))
  return n
}

export function openingWanted(): boolean {
  if (played) return false
  const root = document.getElementById('abertura')
  if (!root) return false
  const q = new URLSearchParams(location.search)
  const skip = location.pathname !== '/' || q.get('abertura') === '0' || matchMedia('(prefers-reduced-motion: reduce)').matches
  if (skip) { played = true; root.remove(); document.documentElement.classList.remove('abrindo'); return false }
  return true
}

export type Snow = ReturnType<typeof startSnow>

export async function playOpening(opts: { natal: boolean; lang: 'pt' | 'en'; target: () => Element | null }): Promise<Snow | null> {
  played = true
  const root = document.getElementById('abertura')!
  const { natal } = opts
  root.classList.add(natal ? 'ab-natal' : 'ab-normal')
  root.innerHTML = `
    <div class="ab-fundo"><svg class="ab-onda" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0,60 V30 Q75,0 150,30 T300,30 T450,30 T600,30 T750,30 T900,30 T1050,30 T1200,30 V60 Z"/></svg></div>
    ${natal ? '<canvas class="ab-neve" aria-hidden="true"></canvas>' : ''}
    <div class="ab-luz" aria-hidden="true"></div>
    <div class="ab-logo">${markSvg('ab', natal)}</div>
    ${natal ? `<p class="ab-festas">${opts.lang === 'en' ? 'Season’s greetings' : 'Boas Festas'}</p>` : ''}`
  root.style.background = 'transparent'

  const fundo = root.querySelector<HTMLElement>('.ab-fundo')!
  const box = root.querySelector<HTMLElement>('.ab-logo')!
  const svg = box.querySelector<SVGSVGElement>('svg')!
  const a = svg.querySelector<SVGGElement>('.mk-a')!
  const xw = svg.querySelector<SVGGElement>('.mk-x-wrap')!
  const x = svg.querySelector<SVGPathElement>('.mk-x')!
  const letters = [...svg.querySelectorAll<SVGPathElement>('.mk-l')]
  const ease = 'cubic-bezier(.22,1,.36,1)'
  let snow: Snow | null = null

  // Lettering: every letter slides in from outside the ring, one after the other, clockwise.
  const ring = (start: number, step: number) =>
    letters.map((l, i) => {
      const [cx, cy] = LETTERS[i].c
      const dx = cx - 380, dy = cy - 330, len = Math.hypot(dx, dy) || 1
      return l.animate(
        [{ opacity: 0, transform: `translate(${(dx / len) * 26}px,${(dy / len) * 26}px) scale(.6)` }, { opacity: 1, transform: 'none' }],
        { duration: 420, delay: start + i * step, easing: ease, fill: 'both' },
      )
    })

  let lastAnim: Animation

  if (!natal) {
    // 1. The pour: a thin stream comes down to the apex and the A fills from the bottom with a moving surface.
    a.style.opacity = '0'
    const wrap = svg.querySelector<SVGGElement>('.mk-liq-wrap')!
    const liq = el('g', { class: 'ab-liq' })
    liq.append(
      el('path', { class: 'ab-surf', fill: '#e3a455', d: 'M-200,0 Q-150,-16 -100,0 T0,0 T100,0 T200,0 T300,0 T400,0 T500,0 T600,0 T700,0 V20 H-200 Z' }),
      el('rect', { x: -200, y: 18, width: 900, height: 460, fill: '#e3a455' }),
    )
    wrap.append(liq)
    const stream = el('line', { class: 'ab-fio', x1: 202, y1: -1600, x2: 202, y2: 236, stroke: '#e3a455', 'stroke-width': 5, 'stroke-linecap': 'round', pathLength: 1 })
    svg.insertBefore(stream, wrap)
    stream.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 380, delay: 150, easing: 'ease-in', fill: 'both' })
    liq.animate([{ transform: 'translateY(612px)' }, { transform: 'translateY(176px)' }], { duration: 1500, delay: 480, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' })
    liq.querySelector('.ab-surf')!.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-200px)' }], { duration: 900, iterations: 4 })
    stream.animate([{ strokeDashoffset: 0, opacity: 1 }, { strokeDashoffset: -1, opacity: 1 }], { duration: 420, delay: 1650, easing: 'ease-in', fill: 'forwards' })
    // the amber settles into the white of the mark
    a.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, delay: 1950, easing: 'ease-out', fill: 'forwards' })
    liq.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 2330, fill: 'forwards' })

    // 2. The garnish: the × drops in spinning, lands with a small bounce and a ripple.
    xw.animate(
      [{ transform: 'translateY(-1100px)', opacity: 1, offset: 0 }, { transform: 'translateY(0)', opacity: 1, offset: 0.72 }, { transform: 'translateY(-26px)', offset: 0.86 }, { transform: 'translateY(0)', opacity: 1, offset: 1 }],
      { duration: 900, delay: 1500, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'both' },
    )
    x.animate([{ transform: 'rotate(-340deg)' }, { transform: 'rotate(0deg)' }], { duration: 900, delay: 1500, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' })
    const ripple = el('circle', { cx: CROSS_C[0], cy: CROSS_C[1], r: 70, fill: 'none', stroke: '#e3a455', 'stroke-width': 3, class: 'ab-ripple' })
    svg.insertBefore(ripple, xw)
    ripple.animate([{ transform: 'scale(.55)', opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { transform: 'scale(1.9)', opacity: 0 }], { duration: 760, delay: 2130, easing: 'ease-out', fill: 'both' })

    // 3. The rim: the lettering goes round.
    const ls = ring(2250, 52)
    lastAnim = ls[ls.length - 1]
  } else {
    snow = startSnow(root.querySelector<HTMLCanvasElement>('.ab-neve')!, 110)
    // 1. The tree stands up.
    a.animate([{ clipPath: 'inset(100% 0 0 0)', transform: 'translateY(30px)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 950, delay: 250, easing: ease, fill: 'both' })
    // 2. The garland is strung and the bulbs light up one by one.
    svg.querySelector('.mk-wire')!.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 800, delay: 1000, easing: 'ease-in-out', fill: 'both' })
    const bulbs = [...svg.querySelectorAll<SVGGElement>('.mk-bulb')]
    bulbs.forEach((b, i) => b.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.5)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: 1250 + i * 95, easing: 'ease-out', fill: 'both' }))
    // 3. The star comes down, gold, and takes its place.
    xw.animate([{ transform: 'translate(420px,-1000px)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: 'translate(0,0)', opacity: 1 }], { duration: 1150, delay: 2050, easing: ease, fill: 'both' })
    x.animate([{ transform: 'rotate(300deg) scale(.5)' }, { transform: 'rotate(0deg) scale(1)' }], { duration: 1150, delay: 2050, easing: ease, fill: 'both' })
    const rays = el('g', { class: 'ab-rays', stroke: '#ffcf5c', 'stroke-width': 4, 'stroke-linecap': 'round' })
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4 + 0.39
      rays.append(el('line', { x1: CROSS_C[0] + Math.cos(t) * 118, y1: CROSS_C[1] + Math.sin(t) * 118, x2: CROSS_C[0] + Math.cos(t) * 160, y2: CROSS_C[1] + Math.sin(t) * 160 }))
    }
    svg.insertBefore(rays, xw)
    rays.animate([{ transform: 'scale(.4)', opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 800, delay: 3050, easing: 'ease-out', fill: 'both' })
    // 4. The lettering, then the greeting.
    const ls = ring(3000, 46)
    root.querySelector('.ab-festas')!.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 3500, easing: ease, fill: 'both' })
    lastAnim = ls[ls.length - 1]
  }

  // The whole opening runs at this speed: short enough that nobody waits for the site.
  root.getAnimations({ subtree: true }).forEach((an) => an.updatePlaybackRate(natal ? 2.4 : 2.3))
  await done(lastAnim)
  await wait(natal ? 260 : 120)

  // Exit. The mark flies to its place in the hero, measured now, with the page still and the scroll locked.
  const hero = opts.target()
  const from = svg.getBoundingClientRect()
  const to = hero?.getBoundingClientRect()
  root.querySelector('.ab-luz')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' })
  root.querySelector('.ab-festas')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' })
  document.documentElement.classList.add('revelar')
  const out = natal
    ? fundo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-in-out', fill: 'forwards' })
    : fundo.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(116%)' }], { duration: 700, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' })
  if (!natal) fundo.querySelector('.ab-onda path')!.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-300px)' }], { duration: 700, easing: 'linear' })
  let fly: Animation | null = null
  if (to && to.width > 0) {
    const s = to.width / from.width
    box.style.transformOrigin = '0 0'
    const b = box.getBoundingClientRect()
    fly = box.animate(
      [{ transform: 'none' }, { transform: `translate(${to.left - b.left - (from.left - b.left) * s}px,${to.top - b.top - (from.top - b.top) * s}px) scale(${s})` }],
      { duration: 650, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' },
    )
  }
  await Promise.all([done(out), fly ? done(fly) : Promise.resolve()])
  document.documentElement.classList.add('pousou')
  document.documentElement.classList.remove('abrindo')
  if (snow) {
    // the snow keeps falling over the page; the canvas moves out of the overlay
    const c = root.querySelector<HTMLCanvasElement>('.ab-neve')!
    c.classList.add('neve-site')
    document.body.append(c)
  }
  root.remove()
  return snow
}
