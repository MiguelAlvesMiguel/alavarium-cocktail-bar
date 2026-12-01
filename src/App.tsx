import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { DAYS, price, useI18n, type Key } from './i18n'
import { menuCategories, tr } from './data/menu'
import { reviews } from './data/reviews'
import { COMPLAINTS, FACEBOOK, HOURS, INSTAGRAM, MAPS, MAP_EMBED, PHONE_DISPLAY, PHONE_TEL, TRIPADVISOR, openState } from './data/site'
import { markSvg } from './mark'
import { isNatal } from './season'
import { openingWanted, playOpening, type Snow } from './intro'
import { startSnow } from './snow'

/* ───────────── tiny router: "/" and "/menu" ───────────── */
function usePath(): [string, (to: string) => void] {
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

function Link({ to, go, className, children, onClick, label }: { to: string; go: (t: string) => void; className?: string; children: ReactNode; onClick?: () => void; label?: string }) {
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
const I = {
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
function useReveal(dep: unknown) {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('.rv:not(.in)')]
    if (!('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('in'))
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { rootMargin: '0px 0px -8% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [dep])
}

function Brand({ className = '' }: { className?: string }) {
  return (
    <span className={`brand ${className}`}>
      Alavarium<sup aria-hidden="true">×</sup>
    </span>
  )
}

function LangSwitch() {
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
const NAV: [Key, string][] = [
  ['nav.signatures', '/#autorais'],
  ['nav.menu', '/#menu'],
  ['nav.gallery', '/#galeria'],
  ['nav.reviews', '/#testemunhos'],
  ['nav.contact', '/#contacto'],
]

function Navbar({ go }: { go: (t: string) => void }) {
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
        <div className="mx-auto flex h-[76px] max-w-[1480px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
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
const fmt = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

function OpenPill() {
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

function Hero({ go, natal, logoRef }: { go: (t: string) => void; natal: boolean; logoRef: React.RefObject<HTMLDivElement | null> }) {
  const { t } = useI18n()
  const mark = useMemo(() => ({ __html: markSvg('hero', natal) }), [natal])
  return (
    <section id="topo" className="hero relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-bone">
      <div className="absolute inset-0 -z-10">
        <img
          src="/img/hero-1600.webp"
          srcSet="/img/hero-900.webp 900w, /img/hero-1600.webp 1600w, /img/hero-2560.webp 2560w"
          sizes="(max-aspect-ratio: 4/3) 134vh, 100vw"
          width={2560}
          height={1920}
          alt=""
          fetchPriority="high"
          className="hero-foto h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(11,10,9,.94)_0%,rgba(11,10,9,.72)_42%,rgba(11,10,9,.56)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,10,9,.7)_0%,rgba(11,10,9,0)_26%,rgba(11,10,9,0)_62%,rgba(11,10,9,.96)_100%)]" />
      </div>

      <div className="mx-auto grid w-full max-w-[1480px] flex-1 items-center gap-8 px-5 pb-8 pt-[104px] sm:px-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12 lg:px-12 lg:pt-[110px]">
        <div className="order-2 lg:order-1">
          <p className="entra kicker text-amber">{t('hero.tag')}</p>
          <h1 className="entra hero-h mt-4 font-display" style={{ transitionDelay: '80ms' }}>
            Alavarium
            <em className="block">Cocktail Bar</em>
          </h1>
          <p className="entra mt-6 max-w-[34rem] text-[17px] leading-relaxed text-bone/75 sm:text-lg" style={{ transitionDelay: '160ms' }}>
            {t('hero.sub')}
          </p>
          <div className="entra mt-9 flex flex-wrap gap-3" style={{ transitionDelay: '240ms' }}>
            <Link to="/#menu" go={go} className="btn btn-amber">
              {t('hero.menu')} {I.arrow}
            </Link>
            <a href={MAPS} target="_blank" rel="noopener noreferrer" className="btn btn-line">
              {I.pin} {t('hero.loc')}
            </a>
          </div>
        </div>
        <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
          <div className="hero-logo-wrap">
            <div className="hero-halo" aria-hidden="true" />
            <div ref={logoRef} className="hero-logo" dangerouslySetInnerHTML={mark} />
          </div>
        </div>
      </div>

      <div className="entra border-t border-bone/10" style={{ transitionDelay: '320ms' }}>
        <div className="mx-auto flex max-w-[1480px] flex-col gap-4 px-5 py-5 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <OpenPill />
          <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] uppercase tracking-[0.2em] text-bone/60">
            <span>{t('hero.find')}</span>
            {[['TripAdvisor', TRIPADVISOR], ['Instagram', INSTAGRAM], ['Facebook', FACEBOOK]].map(([n, h]) => (
              <a key={n} href={h} target="_blank" rel="noopener noreferrer" className="sub-link text-bone/90">{n}</a>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}

/* ───────────── moving band ───────────── */
function Band() {
  const { t } = useI18n()
  const words = (['band.1', 'band.2', 'band.3', 'band.4', 'band.5', 'band.6'] as Key[]).map((k) => t(k))
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden}>
      {words.map((w) => (
        <span key={w} className="flex items-center whitespace-nowrap">
          <span className="px-7 font-display text-[clamp(1.5rem,3vw,2.6rem)] italic">{w}</span>
          <span className="text-[1.4em] leading-none text-ink/60">×</span>
        </span>
      ))}
    </div>
  )
  return (
    <div className="overflow-hidden bg-amber py-4 text-ink sm:py-5">
      <div className="faixa flex w-max">{row(false)}{row(true)}{row(true)}</div>
    </div>
  )
}

/* ───────────── signatures ───────────── */
function LazyVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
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

function Signatures() {
  const { t, lang } = useI18n()
  const sig = menuCategories.find((c) => c.id === 'autorais')!
  return (
    <section id="autorais" className="relative bg-ink py-24 text-bone sm:py-32">
      <div className="mx-auto grid max-w-[1480px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20 lg:px-12">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="rv kicker text-amber">{t('sig.kicker')}</p>
          <h2 className="rv sec-h mt-4 font-display">{t('sig.title')}</h2>
          <p className="rv mt-5 max-w-md text-[17px] leading-relaxed text-bone/70">{t('sig.body')}</p>
          <div className="rv moldura mt-10 aspect-[4/5] max-h-[62vh] w-full max-w-[440px] overflow-hidden">
            <LazyVideo src="/video/v1.mp4" poster="/video/v1.webp" className="h-full w-full object-cover" />
          </div>
        </div>
        <ol className="flex flex-col">
          {sig.items.map((it, i) => (
            <li key={it.name.pt} className="rv autoral" style={{ transitionDelay: `${i * 60}ms` }}>
              <div className="flex items-baseline justify-between gap-6">
                <h3 className="font-display text-[clamp(2rem,4.6vw,4.2rem)] leading-[1.02]">{tr(it.name, lang)}</h3>
                <span className="shrink-0 font-display text-2xl italic text-amber sm:text-3xl">{price(it.price, lang)}</span>
              </div>
              {it.description && <p className="mt-3 text-[15px] uppercase tracking-[0.16em] text-bone/60">{tr(it.description, lang)}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ───────────── menu (home) ───────────── */
function MenuList({ id }: { id: string }) {
  const { lang } = useI18n()
  const cat = menuCategories.find((c) => c.id === id)!
  return (
    <ul className="grid gap-x-14 gap-y-7 md:grid-cols-2">
      {cat.items.map((it) => (
        <li key={it.name.pt} className="prato">
          <div className="flex items-baseline gap-3">
            <h3 className="font-display text-[22px] leading-tight sm:text-2xl">{tr(it.name, lang)}</h3>
            <span className="pontos" aria-hidden="true" />
            <span className="shrink-0 font-display text-xl italic text-copper">{price(it.price, lang)}</span>
          </div>
          {it.description && <p className="mt-1.5 text-[15px] leading-snug text-ink/65">{tr(it.description, lang)}</p>}
        </li>
      ))}
    </ul>
  )
}

function MenuHome({ go }: { go: (t: string) => void }) {
  const { t, lang } = useI18n()
  const [id, setId] = useState(menuCategories[0].id)
  return (
    <section id="menu" className="papel relative py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="rv kicker text-copper">{t('menu.kicker')}</p>
            <h2 className="rv sec-h mt-4 font-display">{t('menu.title')}</h2>
            <p className="rv mt-4 max-w-lg text-[17px] text-ink/70">{t('menu.sub')}</p>
          </div>
          <div className="rv self-start md:self-auto">
            <Link to="/menu" go={go} className="btn btn-ink">
              {t('menu.full')} {I.arrow}
            </Link>
          </div>
        </div>
        <div className="rv mt-12">
          <div className="seps flex gap-2 overflow-x-auto pb-2" role="tablist">
            {menuCategories.map((c) => (
              <button key={c.id} type="button" role="tab" aria-selected={id === c.id} onClick={() => setId(c.id)} className={`sep ${id === c.id ? 'on' : ''}`}>
                {tr(c.label, lang)}
                <span className="ml-2 text-[11px] opacity-60">{c.items.length}</span>
              </button>
            ))}
          </div>
        </div>
        <div key={id} className="carta mt-10 sm:mt-12">
          <MenuList id={id} />
        </div>
        <p className="mt-12 text-sm text-ink/55">{t('menu.note')}</p>
      </div>
    </section>
  )
}

/* ───────────── gallery ───────────── */
type Media = { kind: 'img'; n: string; w: number; h: number } | { kind: 'video'; n: string }
const MEDIA: Media[] = [
  { kind: 'img', n: 'g01', w: 1200, h: 1473 }, { kind: 'img', n: 'g02', w: 962, h: 1202 }, { kind: 'video', n: 'v1' }, { kind: 'img', n: 'g03', w: 1080, h: 1350 },
  { kind: 'img', n: 'g04', w: 1200, h: 1500 }, { kind: 'img', n: 'g05', w: 1200, h: 1500 }, { kind: 'img', n: 'g06', w: 1200, h: 1200 }, { kind: 'video', n: 'v2' },
  { kind: 'img', n: 'g07', w: 1200, h: 1500 }, { kind: 'img', n: 'g08', w: 1200, h: 1600 }, { kind: 'img', n: 'g09', w: 1200, h: 1600 }, { kind: 'img', n: 'g10', w: 1200, h: 1500 },
]
const big = (m: Media) => (m.kind === 'img' ? `/img/${m.n}-${m.w}.webp` : `/video/${m.n}.mp4`)

function Lightbox({ i, set }: { i: number; set: (v: number | null) => void }) {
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

function Gallery() {
  const { t } = useI18n()
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section id="galeria" className="bg-coal py-24 text-bone sm:py-32">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="rv kicker text-amber">{t('gal.kicker')}</p>
            <h2 className="rv sec-h mt-4 font-display">{t('gal.title')}</h2>
          </div>
          <div className="rv self-start md:self-auto">
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn btn-line">
              {I.ig} {t('gal.ig')}
            </a>
          </div>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {MEDIA.map((m, i) => (
            <div key={m.n} className="rv" style={{ transitionDelay: `${(i % 4) * 70}ms` }}>
              <button type="button" className="tile group relative block aspect-[4/5] w-full overflow-hidden bg-soot" onClick={() => setOpen(i)} aria-label={m.kind === 'img' ? `${t('gal.photo')} ${i + 1}` : t('gal.video')}>
                {m.kind === 'img' ? (
                  <img src={`/img/${m.n}-600.webp`} srcSet={`/img/${m.n}-600.webp 600w, ${big(m)} ${m.w}w`} sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" width={600} height={750} loading="lazy" decoding="async" alt="" className="h-full w-full object-cover" />
                ) : (
                  <>
                    <LazyVideo src={big(m)} poster={`/video/${m.n}.webp`} className="h-full w-full object-cover" />
                    <span className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-full bg-ink/70 text-bone">{I.play}</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
      {open !== null && <Lightbox i={open} set={setOpen} />}
    </section>
  )
}

/* ───────────── reviews: one row that always moves; hover slows it, never stops it ───────────── */
function Reviews() {
  const { t } = useI18n()
  const track = useRef<HTMLDivElement>(null)
  const anim = useRef<Animation | null>(null)
  useEffect(() => {
    const el = track.current
    if (!el || !el.animate) return
    const a = el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration: 70000, iterations: Infinity, easing: 'linear' })
    anim.current = a
    return () => a.cancel()
  }, [])
  const rate = (r: number) => anim.current?.updatePlaybackRate(r)
  const cards = (hidden: boolean) =>
    reviews.map((r) => (
      <a key={r.author + hidden} href={r.url} target="_blank" rel="noopener noreferrer" className="opiniao" aria-hidden={hidden} tabIndex={hidden ? -1 : 0}>
        <span className="flex gap-1 text-amber" role="img" aria-label="5/5">{[0, 1, 2, 3, 4].map((s) => <span key={s}>{I.star}</span>)}</span>
        <span className="mt-5 block font-display text-[19px] leading-[1.5] text-bone/90 sm:text-[21px]">“{r.text}”</span>
        <span className="mt-auto flex items-end justify-between gap-4 pt-7">
          <span>
            <span className="block text-[15px] font-semibold tracking-wide">{r.author}</span>
            <span className="block text-xs uppercase tracking-[0.2em] text-bone/50">{t('rev.source')}</span>
          </span>
          <span className="flex items-center gap-2 text-[13px] uppercase tracking-[0.18em] text-amber">{t('rev.google')} {I.arrow}</span>
        </span>
      </a>
    ))
  return (
    <section id="testemunhos" className="overflow-hidden bg-ink py-24 text-bone sm:py-32">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <p className="rv kicker text-amber">{t('rev.kicker')}</p>
        <h2 className="rv sec-h mt-4 max-w-3xl font-display">{t('rev.title')}</h2>
      </div>
      <div className="mt-14" onMouseEnter={() => rate(0.3)} onMouseLeave={() => rate(1)}>
        <div ref={track} className="flex w-max">
          <div className="flex shrink-0 gap-5 pr-5">{cards(false)}</div>
          <div className="flex shrink-0 gap-5 pr-5">{cards(true)}</div>
        </div>
      </div>
    </section>
  )
}

/* ───────────── contact ───────────── */
function ContactForm() {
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

function Contact() {
  const { t, lang } = useI18n()
  const today = openState().day
  const rows: [string, string, boolean][] = [
    [DAYS[lang][1], '10:30 – 20:00', today === 1],
    [lang === 'pt' ? 'Terça a Sábado' : 'Tuesday to Saturday', '10:30 – 02:00', today >= 2],
    [DAYS[lang][0], t('con.closed'), today === 0],
  ]
  return (
    <section id="contacto" className="papel py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          <div className="rv relative">
            <div className="relative aspect-[3/4] overflow-hidden lg:sticky lg:top-28">
              <img src="/img/rua-700.webp" srcSet="/img/rua-700.webp 700w, /img/rua-1400.webp 1400w" sizes="(min-width:1024px) 40vw, 100vw" width={1400} height={1867} loading="lazy" decoding="async" alt={t('con.photo')} className="h-full w-full object-cover" />
              <a href={MAPS} target="_blank" rel="noopener noreferrer" className="absolute bottom-0 left-0 flex items-center gap-3 bg-ink px-5 py-4 text-[13px] uppercase tracking-[0.2em] text-bone transition-colors hover:bg-copper">
                {I.pin} R. do Lavadouro 2, Aveiro
              </a>
            </div>
          </div>
          <div>
            <p className="rv kicker text-copper">{t('con.kicker')}</p>
            <h2 className="rv sec-h mt-4 font-display">{t('con.title')}</h2>
            <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2">
              <div className="rv bloco">
                <h3>{t('con.address')}</h3>
                <p className="text-lg leading-relaxed">R. do Lavadouro 2<br />3800-198 Aveiro<br />Portugal</p>
                <a href={MAPS} target="_blank" rel="noopener noreferrer" className="sub-link mt-3 inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-copper">{t('con.directions')} {I.arrow}</a>
              </div>
              <div className="rv bloco">
                <h3>{t('con.phone')}</h3>
                <a href={`tel:${PHONE_TEL}`} className="font-display text-[28px] tabular-nums transition-colors hover:text-copper">{PHONE_DISPLAY}</a>
                <h3 className="mt-7">{t('con.social')}</h3>
                <div className="flex gap-5 text-[15px] font-medium">
                  <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="sub-link inline-flex items-center gap-2">{I.ig} Instagram</a>
                  <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="sub-link inline-flex items-center gap-2">{I.fb} Facebook</a>
                </div>
              </div>
              <div className="rv bloco sm:col-span-2">
                <h3>{t('con.hours')}</h3>
                <dl className="horario">
                  {rows.map(([d, h, on]) => (
                    <div key={d} className={on ? 'on' : ''}>
                      <dt>{d}</dt>
                      <dd>{h}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <div className="rv mt-12 border-t border-ink/15 pt-10">
              <h3 className="font-display text-3xl">{t('con.send')}</h3>
              <p className="mb-7 mt-2 text-ink/70">{t('con.sendBody')}</p>
              <ContactForm />
            </div>
          </div>
        </div>
        <div className="rv mapa mt-16 h-[380px] w-full overflow-hidden sm:h-[440px]">
          <iframe src={MAP_EMBED} title={t('con.map')} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0" />
        </div>
      </div>
    </section>
  )
}

/* ───────────── footer ───────────── */
function Footer({ go, slim = false }: { go: (t: string) => void; slim?: boolean }) {
  const { t } = useI18n()
  return (
    <footer className="overflow-hidden bg-ink text-bone">
      {!slim && (
        <div className="mx-auto max-w-[1480px] px-5 pt-20 sm:px-8 lg:px-12">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <p className="max-w-sm text-[17px] leading-relaxed text-bone/70">{t('foot.blurb')}</p>
            <nav className="flex flex-col gap-3 text-[13px] uppercase tracking-[0.2em]" aria-label="Rodapé">
              {NAV.map(([k, to]) => (
                <Link key={k} to={to} go={go} className="sub-link self-start text-bone/80">{t(k)}</Link>
              ))}
            </nav>
            <div className="flex flex-col gap-3 text-[15px] text-bone/80">
              <a href={`tel:${PHONE_TEL}`} className="sub-link self-start tabular-nums">{PHONE_DISPLAY}</a>
              <a href={MAPS} target="_blank" rel="noopener noreferrer" className="sub-link self-start">R. do Lavadouro 2, 3800-198 Aveiro</a>
              <div className="mt-2 flex gap-2">
                <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="p-2 pl-0 opacity-80 hover:opacity-100">{I.ig}</a>
                <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="p-2 opacity-80 hover:opacity-100">{I.fb}</a>
              </div>
            </div>
          </div>
          <Link to="/" go={go} className="rodape-marca mt-14 block font-display" label={t('foot.top')}>
            <Brand />
          </Link>
        </div>
      )}
      <div className="border-t border-bone/10">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-3 px-5 py-6 text-[13px] text-bone/60 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <p>© {new Date().getFullYear()} Alavarium Cocktail Bar. {t('foot.rights')}</p>
          <p className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href={COMPLAINTS} target="_blank" rel="noopener noreferrer" className="sub-link">{t('foot.complaints')}</a>
            <a href="https://www.nexosolutions.co" target="_blank" rel="noopener noreferrer" className="credito">
              {t('foot.credit')} <strong>Nexo Solutions</strong>
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}

/* ───────────── full menu page ───────────── */
function MenuPage({ go }: { go: (t: string) => void }) {
  const { t, lang } = useI18n()
  useReveal(lang)
  useEffect(() => {
    document.title = 'Menu · Alavarium Cocktail Bar, Aveiro'
    document.documentElement.classList.add('pousou')
  }, [])
  return (
    <div className="papel min-h-screen text-ink">
      <header className="sticky top-0 z-30 bg-ink text-bone">
        <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" go={go} className="text-[24px] sm:text-[28px]" label="Alavarium Cocktail Bar"><Brand /></Link>
          <div className="flex items-center gap-3 sm:gap-6">
            <LangSwitch />
            <Link to="/" go={go} className="nav-link whitespace-nowrap !text-[12px] sm:!text-[13px]">{t('menu.back')}</Link>
          </div>
        </div>
        <div className="border-t border-bone/10">
          <div className="seps mx-auto flex max-w-[1180px] gap-1 overflow-x-auto px-3 sm:px-6">
            {menuCategories.map((c) => (
              <a key={c.id} href={`#${c.id}`} className="nav-link shrink-0 whitespace-nowrap px-3 py-3.5 !text-[12px]">{tr(c.label, lang)}</a>
            ))}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1180px] px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
        <p className="kicker text-copper">{t('menu.kicker')}</p>
        <h1 className="sec-h mt-4 font-display">{t('menu.title')}</h1>
        <p className="mt-4 max-w-lg text-[17px] text-ink/70">{t('menu.sub')}</p>
        {menuCategories.map((c) => (
          <section key={c.id} id={c.id} className="rv mt-16 scroll-mt-36 border-t border-ink/20 pt-8 sm:mt-20">
            <h2 className="mb-9 flex items-baseline gap-4 font-display text-[clamp(2rem,4vw,3.2rem)] italic">
              {tr(c.label, lang)} <span className="font-body text-xs not-italic tracking-[0.25em] text-ink/50">{c.items.length}</span>
            </h2>
            <MenuList id={c.id} />
          </section>
        ))}
        <p className="mt-16 text-sm text-ink/55">{t('menu.note')}</p>
      </main>
      <Footer go={go} slim />
    </div>
  )
}

/* ───────────── home ───────────── */
let seasonSnow: Snow | null = null

function Home({ go }: { go: (t: string) => void }) {
  const { lang } = useI18n()
  const natal = useMemo(() => isNatal(), [])
  const logoRef = useRef<HTMLDivElement>(null)
  useReveal(lang)
  useEffect(() => {
    document.title = 'Alavarium Cocktail Bar · Aveiro, Portugal'
    let off = false
    let io: IntersectionObserver | null = null
    const snowOn = (s: Snow | null) => {
      if (off) return void s?.pause(true)
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (natal && !s && !seasonSnow && !reduce) {
        const c = document.createElement('canvas')
        c.className = 'neve-site'
        c.setAttribute('aria-hidden', 'true')
        document.body.append(c)
        s = startSnow(c, 70)
      }
      seasonSnow = s ?? seasonSnow
      const hero = document.getElementById('topo')
      if (seasonSnow && hero) {
        // the snow only falls while the hero is on screen
        io = new IntersectionObserver(([e]) => seasonSnow?.pause(!e.isIntersecting))
        io.observe(hero)
      }
    }
    if (openingWanted()) playOpening({ natal, lang, target: () => logoRef.current?.querySelector('svg') ?? null }).then(snowOn)
    else { document.documentElement.classList.add('pousou'); snowOn(null) }
    if (location.hash) setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 60)
    return () => { off = true; io?.disconnect(); seasonSnow?.pause(true) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      <Navbar go={go} />
      <main>
        <Hero go={go} natal={natal} logoRef={logoRef} />
        <Band />
        <Signatures />
        <MenuHome go={go} />
        <Gallery />
        <Reviews />
        <Contact />
      </main>
      <Footer go={go} />
    </>
  )
}

export default function App() {
  const [path, go] = usePath()
  return path.replace(/\/+$/, '') === '/menu' ? <MenuPage go={go} /> : <Home go={go} />
}
