import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { DAYS, price, useI18n, type Key } from './i18n'
import { menuCategories, tr } from './data/menu'
import { reviews } from './data/reviews'
import { COMPLAINTS, FACEBOOK, HOURS, INSTAGRAM, MAPS, MAP_EMBED, PHONE_DISPLAY, PHONE_TEL, TRIPADVISOR, openState } from './data/site'
/* ───────────── tiny router: "/" and "/menu" ───────────── */
export function usePath(): [string, (to: string) => void] {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const on = () => setPath(location.pathname)
    addEventListener('popstate', on)
    return () => removeEventListener('popstate', on)
  }, [])
  const go = (to: string) => {
    const [p, hash] = to.split('#')
    const same = p === location.pathname
    if (!same) {
      history.pushState(null, '', to)
      setPath(p)
    } else if (hash) history.replaceState(null, '', to)
    if (hash) requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView()))
    else scrollTo({ top: 0, behavior: same ? 'smooth' : 'auto' })
  }
  return [path, go]
}

export function Link({ to, go, className, children, onClick, label }: { to: string; go: (t: string) => void; className?: string; children: ReactNode; onClick?: () => void; label?: string }) {
  return (
    <a
      href={to}
      className={className}
      aria-label={label}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        onClick?.()
        go(to)
      }}
    >
      {children}
    </a>
  )
}

/* ───────────── icons (drawn here: the icon library has no brand marks) ───────────── */
export const I = {
  ig: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  fb: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M13.6 21v-7.2h2.5l.4-3h-2.9V8.9c0-.9.3-1.5 1.6-1.5h1.5V4.7c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.3v3h2.5V21z" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  arrow: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
  ),
  play: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
  ),
  star: (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.3L12 17.1l-5.700 3.100 1.200-6.300L2.800 9.500l6.400-.8z" /></svg>
  ),
}

/* ───────────── scroll reveal: one observer, rest state is always visible without JS ───────────── */
export function useReveal(dep: unknown) {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('.rv:not(.in)')]
    if (!('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('in'))
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { rootMargin: '0px 0px -8% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [dep])
}

export function Brand({ className = '' }: { className?: string }) {
  return (
    <span className={`brand ${className}`}>
      Alavarium<sup aria-hidden="true">×</sup>
    </span>
  )
}

export function LangSwitch() {
  const { lang, setLang } = useI18n()
  return (
    <div className="flex items-center gap-1 text-[13px] font-semibold tracking-[0.18em]" role="group" aria-label="Idioma / Language">
      {(['pt', 'en'] as const).map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span className="opacity-40">/</span>}
          <button type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className={`px-1.5 py-2 uppercase transition-colors ${lang === l ? 'text-amber' : 'opacity-60 hover:opacity-100'}`}>
            {l}
          </button>
        </span>
      ))}
    </div>
  )
}

/* ───────────── navbar ───────────── */
export const NAV: [Key, string][] = [
  ['nav.signatures', '/#autorais'],
  ['nav.menu', '/#menu'],
  ['nav.gallery', '/#galeria'],
  ['nav.reviews', '/#testemunhos'],
  ['nav.contact', '/#contacto'],
]

export function Navbar({ go }: { go: (t: string) => void }) {
  const { t } = useI18n()
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setSolid(scrollY > 40)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('travado', open)
    return () => document.documentElement.classList.remove('travado')
  }, [open])
  return (
    <>
      <header className={`entra fixed inset-x-0 top-0 z-40 text-bone transition-[background-color,box-shadow] duration-500 ${solid || open ? 'bg-ink/95 shadow-[0_1px_0_rgba(243,236,223,.08)]' : 'bg-transparent'}`}>
        <div className="mx-auto flex h-[76px] max-w-[2200px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-[4vw]">
          <Link to="/" go={go} onClick={() => setOpen(false)} className="shrink-0 text-[26px] sm:text-[30px]" label="Alavarium Cocktail Bar">
            <Brand />
          </Link>
          <nav className="hidden items-center gap-8 lg:flex xl:gap-10" aria-label="Principal">
            {NAV.map(([k, to]) => (
              <Link key={k} to={to} go={go} className="nav-link whitespace-nowrap">
                {t(k)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 sm:gap-5">
            <LangSwitch />
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hidden p-2 opacity-70 transition-opacity hover:opacity-100 sm:block">{I.ig}</a>
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hidden p-2 opacity-70 transition-opacity hover:opacity-100 sm:block">{I.fb}</a>
            <Link to="/menu" go={go} className="btn btn-amber hidden whitespace-nowrap !px-5 !py-2.5 lg:inline-flex">
              {t('nav.full')}
            </Link>
            <button type="button" className="burger lg:hidden" aria-label={t(open ? 'nav.close' : 'nav.open')} aria-expanded={open} onClick={() => setOpen(!open)}>
              <span className={open ? 'on' : ''} />
            </button>
          </div>
        </div>
      </header>
      <div className={`gaveta lg:hidden ${open ? 'on' : ''}`} aria-hidden={!open}>
        <nav className="flex flex-col gap-1" aria-label="Menu">
          {NAV.map(([k, to], i) => (
            <Link key={k} to={to} go={go} onClick={() => setOpen(false)} className="gaveta-link">
              <span style={{ transitionDelay: `${open ? 80 + i * 50 : 0}ms` }}>{t(k)}</span>
            </Link>
          ))}
          <Link to="/menu" go={go} onClick={() => setOpen(false)} className="gaveta-link text-amber">
            <span style={{ transitionDelay: `${open ? 330 : 0}ms` }}>{t('nav.full')}</span>
          </Link>
        </nav>
        <div className="mt-auto flex items-center justify-between border-t border-bone/10 pt-6 text-bone/80">
          <a href={`tel:${PHONE_TEL}`} className="text-lg tabular-nums">{PHONE_DISPLAY}</a>
          <div className="flex gap-2">
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="p-3">{I.ig}</a>
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="p-3">{I.fb}</a>
          </div>
        </div>
      </div>
    </>
  )
}

/* ───────────── hero ───────────── */
export const fmt = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export function OpenPill() {
  const { t, lang } = useI18n()
  const [s, setS] = useState(() => openState())
  useEffect(() => {
    const id = setInterval(() => setS(openState()), 60000)
    return () => clearInterval(id)
  }, [])
  const h = HOURS[s.day]
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] uppercase tracking-[0.2em] text-bone/80">
      <span className={`inline-flex items-center gap-2 font-semibold ${s.open ? 'text-amber' : 'text-bone/70'}`}>
        <span className={`h-2 w-2 rounded-full ${s.open ? 'bg-amber pulso' : 'bg-bone/40'}`} />
        {t(s.open ? 'open.now' : 'open.closed')}
      </span>
      <span className="text-bone/40">·</span>
      <span>
        {t('open.today')}, {DAYS[lang][s.day].toLowerCase()}: {h ? `${fmt(h[0])} – ${fmt(h[1])}` : t('con.closed').toLowerCase()}
      </span>
    </p>
  )
}
/* ───────────── signatures ───────────── */
export function LazyVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!v.src) v.src = src; v.play().catch(() => {}) } else v.pause()
    }, { rootMargin: '200px' })
    io.observe(v)
    return () => io.disconnect()
  }, [src])
  return <video ref={ref} poster={poster} muted loop playsInline preload="none" className={className} aria-hidden="true" />
}
/* ───────────── gallery ───────────── */
// c/r = columns/rows the tile takes in the 12-column desktop mosaic; wide = landscape tile on phones
type Tile = { c: number; r: number; wide?: boolean }
export type Media = ({ kind: 'img'; n: string; w: number; h: number } | { kind: 'video'; n: string }) & Partial<Tile>
// every photo the site can use: g = the bar's Instagram, m = its Google Maps listing (full resolution)
export const POOL: Extract<Media, { kind: 'img' }>[] = [
  { kind: 'img', n: 'g01', w: 1200, h: 1473 }, { kind: 'img', n: 'g02', w: 962, h: 1202 }, { kind: 'img', n: 'g03', w: 1080, h: 1350 },
  { kind: 'img', n: 'g04', w: 1200, h: 1500 }, { kind: 'img', n: 'g05', w: 1200, h: 1500 }, { kind: 'img', n: 'g06', w: 1200, h: 1200 },
  { kind: 'img', n: 'g07', w: 1200, h: 1500 }, { kind: 'img', n: 'g08', w: 1200, h: 1600 },
  { kind: 'img', n: 'm01', w: 1600, h: 1200 }, { kind: 'img', n: 'm03', w: 1600, h: 1205 }, { kind: 'img', n: 'm04', w: 1600, h: 1067 },
  { kind: 'img', n: 'm05', w: 1440, h: 810 }, { kind: 'img', n: 'm06', w: 1600, h: 2133 }, { kind: 'img', n: 'm07', w: 1600, h: 2133 }, { kind: 'img', n: 'm10', w: 1600, h: 900 },
]
const at = (n: string, t: Tile): Media => ({ ...POOL.find((p) => p.n === n)!, ...t })
// the gallery, in mosaic order (rows of 12 columns: 8+4, 3+6+3, 5+3+4, 6+3+3)
export const MEDIA: Media[] = [
  at('m01', { c: 8, r: 4, wide: true }), at('g01', { c: 4, r: 4 }),
  at('m07', { c: 3, r: 4 }), at('m04', { c: 6, r: 4, wide: true }), { kind: 'video', n: 'v1', c: 3, r: 4 },
  at('m05', { c: 5, r: 3, wide: true }), at('g03', { c: 3, r: 3 }), at('m10', { c: 4, r: 3, wide: true }),
  at('m03', { c: 6, r: 3, wide: true }), at('g05', { c: 3, r: 3 }), at('m06', { c: 3, r: 3 }),
]
export const big = (m: Media) => (m.kind === 'img' ? `/img/${m.n}-${m.w}.webp` : `/video/${m.n}.mp4`)

export function Lightbox({ i, set }: { i: number; set: (v: number | null) => void }) {
  const { t } = useI18n()
  const m = MEDIA[i]
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') set(null)
      if (e.key === 'ArrowRight') set((i + 1) % MEDIA.length)
      if (e.key === 'ArrowLeft') set((i + MEDIA.length - 1) % MEDIA.length)
    }
    addEventListener('keydown', on)
    document.documentElement.classList.add('travado')
    return () => { removeEventListener('keydown', on); document.documentElement.classList.remove('travado') }
  }, [i, set])
  return (
    <div className="luz fixed inset-0 z-[60] flex items-center justify-center bg-ink/95 p-4 sm:p-10" role="dialog" aria-modal="true" onClick={() => set(null)}>
      <button type="button" className="absolute right-3 top-3 z-10 p-3 text-bone/80 hover:text-bone" aria-label={t('gal.close')} onClick={() => set(null)}>{I.x}</button>
      <button type="button" className="luz-seta left-2 sm:left-6" aria-label={t('gal.prev')} onClick={(e) => { e.stopPropagation(); set((i + MEDIA.length - 1) % MEDIA.length) }}><span className="rotate-180">{I.arrow}</span></button>
      <button type="button" className="luz-seta right-2 sm:right-6" aria-label={t('gal.next')} onClick={(e) => { e.stopPropagation(); set((i + 1) % MEDIA.length) }}>{I.arrow}</button>
      <div key={i} className="luz-media" onClick={(e) => e.stopPropagation()}>
        {m.kind === 'img' ? (
          <img src={big(m)} width={m.w} height={m.h} alt={t('gal.photo')} className="max-h-[86vh] w-auto max-w-full object-contain" />
        ) : (
          <video src={big(m)} poster={`/video/${m.n}.webp`} controls autoPlay loop playsInline className="max-h-[86vh] w-auto max-w-full" />
        )}
      </div>
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs tracking-[0.3em] text-bone/60">{i + 1} / {MEDIA.length}</p>
    </div>
  )
}
/* ───────────── contact ───────────── */
export function ContactForm() {
  const { t } = useI18n()
  const [state, setState] = useState<'idle' | 'sending' | 'ok'>('idle')
  const [err, setErr] = useState<string | null>(null)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const d = new FormData(form)
    const v = (k: string) => String(d.get(k) ?? '').trim()
    setErr(null)
    if (!v('inquiry-name')) return setErr(t('con.errName'))
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) return setErr(t('con.errEmail'))
    if (!v('message')) return setErr(t('con.errMessage'))
    setState('sending')
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(d as never).toString() })
      if (!r.ok) throw new Error(String(r.status))
      form.reset()
      setState('ok')
    } catch {
      setState('idle')
      setErr(t('con.errSubmit'))
    }
  }
  return (
    <form name="site-inquiry" method="POST" action="/" onSubmit={submit} noValidate className="grid gap-5">
      <input type="hidden" name="form-name" value="site-inquiry" />
      <p className="hidden" aria-hidden="true"><input name="bot-field" tabIndex={-1} autoComplete="off" /></p>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="campo"><span>{t('con.name')}</span><input type="text" name="inquiry-name" autoComplete="name" /></label>
        <label className="campo"><span>{t('con.email')}</span><input type="email" name="email" autoComplete="email" /></label>
      </div>
      <label className="campo"><span>{t('con.message')}</span><textarea name="message" rows={4} /></label>
      {err && <p role="alert" className="text-[15px] font-medium text-[#a3261c]">{err}</p>}
      {state === 'ok' && <p role="status" className="text-[15px] font-medium text-[#1f6b3f]">{t('con.ok')}</p>}
      <button type="submit" disabled={state === 'sending'} className="btn btn-ink justify-self-start disabled:opacity-60">
        {t(state === 'sending' ? 'con.sending' : 'con.submit')} {I.arrow}
      </button>
    </form>
  )
}
