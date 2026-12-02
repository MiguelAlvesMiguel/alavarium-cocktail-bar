import { useEffect, useMemo, useRef, useState } from 'react'
import { DAYS, price, useI18n } from './i18n'
import { menuCategories, tr } from './data/menu'
import { reviews } from './data/reviews'
import { FACEBOOK, INSTAGRAM, MAPS, MAP_EMBED, PHONE_DISPLAY, PHONE_TEL, TRIPADVISOR, openState } from './data/site'
import { markSvg } from './mark'
import { ContactForm, I, LazyVideo, Lightbox, Link, MEDIA, OpenPill, big, type Media } from './ui'

type Go = (t: string) => void
const img = (n: string) => MEDIA.find((m) => m.n === n) as Extract<Media, { kind: 'img' }>

/* ───────────── hero: the words on the dark, the bar's own photos rolling beside them ───────────── */
const REELS = [
  ['g03', 'g05', 'g01', 'g08', 'g07'],
  ['g02', 'g04', 'g09', 'g10', 'g06'],
  ['g07', 'g01', 'g04', 'g03', 'g05'],
]

function Reel({ names, i }: { names: string[]; i: number }) {
  const set = (dup: boolean) =>
    names.map((n) => {
      const m = img(n)
      return (
        <div key={n + dup} className="reel-item" style={{ aspectRatio: `${m.w} / ${m.h}` }}>
          <img src={`/img/${n}-600.webp`} width={600} height={Math.round((600 * m.h) / m.w)} alt="" decoding="async"  />
        </div>
      )
    })
  return (
    <div className={`reel reel-${i}`}>
      <div className="reel-track">{set(false)}{set(true)}</div>
    </div>
  )
}

export function Hero({ go, natal, logoRef }: { go: Go; natal: boolean; logoRef: React.RefObject<HTMLDivElement | null> }) {
  const { t } = useI18n()
  const mark = useMemo(() => ({ __html: markSvg('hero', natal) }), [natal])
  return (
    <section id="topo" className="hero2 bg-ink text-bone">
      <div className="hero2-txt">
        <div className="hero-logo-wrap">
          <div ref={logoRef} className="hero-logo" dangerouslySetInnerHTML={mark} />
        </div>
        <div className="hero2-copy">
          <p className="entra kicker text-amber">{t('hero.tag')}</p>
          <h1 className="entra hero-h mt-3 font-display" style={{ transitionDelay: '70ms' }}>
            Alavarium <em>Cocktail Bar</em>
          </h1>
          <p className="entra mt-5 max-w-[36rem] text-[17px] leading-relaxed text-bone/75 sm:text-[19px]" style={{ transitionDelay: '140ms' }}>
            {t('hero.sub')}
          </p>
          <div className="entra mt-8 flex flex-wrap gap-3" style={{ transitionDelay: '210ms' }}>
            <Link to="/#menu" go={go} className="btn btn-amber">
              {t('hero.menu')} {I.arrow}
            </Link>
            <a href={MAPS} target="_blank" rel="noopener noreferrer" className="btn btn-line">
              {I.pin} {t('hero.loc')}
            </a>
          </div>
        </div>
        <div className="entra hero2-foot" style={{ transitionDelay: '280ms' }}>
          <OpenPill />
          <p className="flex flex-wrap items-center gap-x-5 gap-y-1 font-label text-[13px] uppercase tracking-[0.2em] text-bone/60">
            <span>{t('hero.find')}</span>
            {[['TripAdvisor', TRIPADVISOR], ['Instagram', INSTAGRAM], ['Facebook', FACEBOOK]].map(([n, h]) => (
              <a key={n} href={h} target="_blank" rel="noopener noreferrer" className="sub-link text-bone/90">{n}</a>
            ))}
          </p>
        </div>
      </div>
      <div className="entra hero2-reels" aria-hidden="true" style={{ transitionDelay: '120ms' }}>
        {REELS.map((r, i) => <Reel key={i} names={r} i={i} />)}
      </div>
    </section>
  )
}

/* ───────────── signatures: the pour fills half the screen, the six names fill the other ───────────── */
export function Signatures() {
  const { t, lang } = useI18n()
  const sig = menuCategories.find((c) => c.id === 'autorais')!
  return (
    <section id="autorais" className="sig bg-coal text-bone">
      <div className="sig-film">
        <LazyVideo src="/video/v1.mp4" poster="/video/v1.webp" className="h-full w-full object-cover" />
        <div className="sig-veil" />
        <div className="sig-head">
          <p className="rv kicker text-amber">{t('sig.kicker')}</p>
          <h2 className="rv sec-h mt-3 font-display">{t('sig.title')}</h2>
          <p className="rv mt-4 max-w-md text-[17px] leading-relaxed text-bone/80">{t('sig.body')}</p>
        </div>
      </div>
      <ol className="sig-list">
        {sig.items.map((it, i) => (
          <li key={it.name.pt} className="rv sig-row" style={{ transitionDelay: `${i * 50}ms` }}>
            <span className="sig-n">{String(i + 1).padStart(2, '0')}</span>
            <div className="min-w-0">
              <h3 className="font-display">{tr(it.name, lang)}</h3>
              {it.description && <p>{tr(it.description, lang)}</p>}
            </div>
            <span className="sig-p font-display">{price(it.price, lang)}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ───────────── menu ───────────── */
export function MenuList({ id, cols = false }: { id: string; cols?: boolean }) {
  const { lang } = useI18n()
  const cat = menuCategories.find((c) => c.id === id)!
  return (
    <ul className={`pratos ${cols ? 'pratos-2' : ''}`}>
      {cat.items.map((it, i) => (
        <li key={it.name.pt} className="prato" style={{ animationDelay: `${i * 45}ms` }}>
          <div className="flex items-baseline gap-3">
            <h3 className="font-display">{tr(it.name, lang)}</h3>
            <span className="pontos" aria-hidden="true" />
            <span className="prato-p font-display">{price(it.price, lang)}</span>
          </div>
          {it.description && <p>{tr(it.description, lang)}</p>}
        </li>
      ))}
    </ul>
  )
}

// One photo of the house per chapter of the menu. Decorative: the photos carry no caption and name no drink.
const CAT_PHOTO: Record<string, string> = { classicos: 'g03', autorais: 'g01', 'sem-alcool': 'g02', vinhos: 'g05', spirits: 'g04', bebidas: 'g07' }

export function MenuHome({ go }: { go: Go }) {
  const { t, lang } = useI18n()
  const [id, setId] = useState(menuCategories[0].id)
  const idx = menuCategories.findIndex((c) => c.id === id)
  const ph = img(CAT_PHOTO[id] ?? 'g03')
  return (
    <section id="menu" className="papel carta-sec text-ink">
      <div className="wrap">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="rv kicker text-copper">{t('menu.kicker')}</p>
            <h2 className="rv sec-h mt-3 font-display">{t('menu.title')}</h2>
            <p className="rv mt-4 max-w-lg text-[17px] text-ink/70 sm:text-[19px]">{t('menu.sub')}</p>
          </div>
          <div className="rv self-start md:self-auto">
            <Link to="/menu" go={go} className="btn btn-ink">
              {t('menu.full')} {I.arrow}
            </Link>
          </div>
        </div>

        <div className="rv carta-grid">
          <div className="cats seps" role="tablist" aria-label={t('menu.title')}>
            {menuCategories.map((c, i) => (
              <button key={c.id} type="button" role="tab" aria-selected={id === c.id} onClick={() => setId(c.id)} className={`cat ${id === c.id ? 'on' : ''}`}>
                <span className="cat-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="cat-l font-display">{tr(c.label, lang)}</span>
                <span className="cat-c">{c.items.length}</span>
              </button>
            ))}
          </div>

          <div className="carta-foto">
            <div key={id} className="carta-foto-in">
              <img src={`/img/${ph.n}-600.webp`} srcSet={`/img/${ph.n}-600.webp 600w, ${big(ph)} ${ph.w}w`} sizes="(min-width:1024px) 30vw, 100vw" width={ph.w} height={ph.h} alt="" loading="lazy" decoding="async" />
            </div>
            <span className="carta-foto-n font-display" aria-hidden="true">{String(idx + 1).padStart(2, '0')}</span>
          </div>

          <div key={id} className="carta" role="tabpanel">
            <MenuList id={id} />
            <p className="mt-10 text-sm text-ink/55">{t('menu.note')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────── gallery: one long wall of big photos that the page scroll pulls sideways ───────────── */
export function Gallery() {
  const { t } = useI18n()
  const [open, setOpen] = useState<number | null>(null)
  const sec = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const s = sec.current, tr = track.current
    if (!s || !tr) return
    const mq = matchMedia('(min-width: 1024px) and (hover: hover) and (prefers-reduced-motion: no-preference)')
    let dist = 0, raf = 0, pinned = false
    const paint = () => {
      raf = 0
      if (!pinned) return
      const span = s.offsetHeight - innerHeight
      const p = span > 0 ? Math.min(1, Math.max(0, -s.getBoundingClientRect().top / span)) : 0
      tr.style.transform = `translate3d(${-p * dist}px,0,0)`
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint) }
    const measure = () => {
      pinned = mq.matches
      s.classList.toggle('gal-pinned', pinned)
      if (!pinned) { s.style.height = ''; tr.style.transform = ''; return }
      dist = Math.max(0, tr.scrollWidth - innerWidth)
      s.style.height = `${innerHeight + dist * 0.62}px`
      paint()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(tr)
    addEventListener('resize', measure)
    addEventListener('scroll', ask, { passive: true })
    return () => { ro.disconnect(); removeEventListener('resize', measure); removeEventListener('scroll', ask); cancelAnimationFrame(raf) }
  }, [])
  return (
    <section id="galeria" ref={sec} className="gal bg-ink text-bone">
      <div className="gal-pin">
        <div ref={track} className="gal-track">
          <div className="gal-intro">
            <p className="rv kicker text-amber">{t('gal.kicker')}</p>
            <h2 className="rv sec-h mt-3 font-display">{t('gal.title')}</h2>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="rv btn btn-line mt-8">
              {I.ig} {t('gal.ig')}
            </a>
          </div>
          {MEDIA.map((m, i) => (
            <button key={m.n} type="button" className={`gal-item gal-${i % 3}`} style={{ aspectRatio: m.kind === 'img' ? `${m.w} / ${m.h}` : '9 / 16' }} onClick={() => setOpen(i)} aria-label={m.kind === 'img' ? `${t('gal.photo')} ${i + 1}` : t('gal.video')}>
              {m.kind === 'img' ? (
                <img src={`/img/${m.n}-600.webp`} srcSet={`/img/${m.n}-600.webp 600w, ${big(m)} ${m.w}w`} sizes="(min-width:1024px) 60vh, 78vw" width={m.w} height={m.h} loading="lazy" decoding="async" alt="" />
              ) : (
                <>
                  <LazyVideo src={big(m)} poster={`/video/${m.n}.webp`} className="" />
                  <span className="gal-play">{I.play}</span>
                </>
              )}
              <span className="gal-num font-label">{String(i + 1).padStart(2, '0')}</span>
            </button>
          ))}
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="gal-fim">
            <span className="font-display">@alavariumcocktailbar</span>
            <span className="kicker mt-4 inline-flex items-center gap-3 text-amber">{t('gal.ig')} {I.arrow}</span>
          </a>
        </div>
        <div className="gal-bar" aria-hidden="true"><span ref={bar} /></div>
      </div>
      {open !== null && <Lightbox i={open} set={setOpen} />}
    </section>
  )
}

/* ───────────── reviews: one voice at a time, in large type ───────────── */
export function Reviews() {
  const { t } = useI18n()
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  const [seen, setSeen] = useState(false)
  const sec = useRef<HTMLElement>(null)
  useEffect(() => {
    const s = sec.current
    if (!s || !('IntersectionObserver' in window)) return setSeen(true)
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(s)
    return () => io.disconnect()
  }, [])
  const run = seen && !hold
  useEffect(() => {
    if (!run) return
    const id = setTimeout(() => setI((v) => (v + 1) % reviews.length), 7000)
    return () => clearTimeout(id)
  }, [i, run])
  return (
    <section id="testemunhos" ref={sec} className="rev" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="wrap rev-grid">
        <div className="rev-side">
          <p className="rv kicker">{t('rev.kicker')}</p>
          <h2 className="rv rev-h mt-3 font-display">{t('rev.title')}</h2>
          <div className="rev-names" role="tablist" aria-label={t('rev.kicker')}>
            {reviews.map((r, k) => (
              <button key={r.author} type="button" role="tab" aria-selected={k === i} className={`rev-name ${k === i ? 'on' : ''}`} onClick={() => setI(k)}>
                <span className="rev-tick"><span key={`${i}-${run}`} className={k === i && run ? 'go' : ''} /></span>
                {r.author}
              </button>
            ))}
          </div>
        </div>
        <div className="rev-stack">
          {reviews.map((r, k) => (
            <figure key={r.author} className={`rev-q ${k === i ? 'on' : ''}`} aria-hidden={k !== i}>
              <span className="flex gap-1.5" role="img" aria-label="5/5">{[0, 1, 2, 3, 4].map((s) => <span key={s}>{I.star}</span>)}</span>
              <blockquote className="font-display">“{r.text}”</blockquote>
              <figcaption>
                <span>
                  <strong>{r.author}</strong>
                  <span className="kicker mt-1 block opacity-70">{t('rev.source')}</span>
                </span>
                <a href={r.url} target="_blank" rel="noopener noreferrer" tabIndex={k === i ? 0 : -1} className="btn btn-ink">
                  {t('rev.google')} {I.arrow}
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────────── contact ───────────── */
export function Contact() {
  const { t, lang } = useI18n()
  const today = openState().day
  const rows: [string, string, boolean][] = [
    [DAYS[lang][1], '10:30 – 20:00', today === 1],
    [lang === 'pt' ? 'Terça a Sábado' : 'Tuesday to Saturday', '10:30 – 02:00', today >= 2],
    [DAYS[lang][0], t('con.closed'), today === 0],
  ]
  return (
    <section id="contacto" className="con bg-coal text-bone">
      <div className="con-top">
        <div className="con-foto">
          <img src="/img/rua-700.webp" srcSet="/img/rua-700.webp 700w, /img/rua-1400.webp 1400w" sizes="(min-width:1024px) 42vw, 100vw" width={1400} height={1867} loading="lazy" decoding="async" alt={t('con.photo')} />
          <a href={MAPS} target="_blank" rel="noopener noreferrer" className="con-tag font-label">
            {I.pin} R. do Lavadouro 2, Aveiro
          </a>
        </div>
        <div className="con-info">
          <p className="rv kicker text-amber">{t('con.kicker')}</p>
          <h2 className="rv sec-h mt-3 font-display">{t('con.title')}</h2>
          <dl className="rv horario mt-10">
            {rows.map(([d, h, on]) => (
              <div key={d} className={on ? 'on' : ''}>
                <dt className="font-display">{d}</dt>
                <dd>{h}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div className="rv bloco">
              <h3>{t('con.address')}</h3>
              <p className="text-lg leading-relaxed">R. do Lavadouro 2<br />3800-198 Aveiro<br />Portugal</p>
              <a href={MAPS} target="_blank" rel="noopener noreferrer" className="sub-link mt-3 inline-flex items-center gap-2 font-label text-[13px] font-semibold uppercase tracking-[0.18em] text-amber">{t('con.directions')} {I.arrow}</a>
            </div>
            <div className="rv bloco">
              <h3>{t('con.phone')}</h3>
              <a href={`tel:${PHONE_TEL}`} className="font-display text-[34px] leading-none tabular-nums transition-colors hover:text-amber">{PHONE_DISPLAY}</a>
              <h3 className="mt-7">{t('con.social')}</h3>
              <div className="flex gap-5 text-[15px] font-medium">
                <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="sub-link inline-flex items-center gap-2">{I.ig} Instagram</a>
                <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="sub-link inline-flex items-center gap-2">{I.fb} Facebook</a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="con-bottom">
        <div className="rv con-form text-ink">
          <h3 className="font-display text-[clamp(2rem,3.4vw,3.2rem)] leading-none">{t('con.send')}</h3>
          <p className="mb-7 mt-3 text-ink/70">{t('con.sendBody')}</p>
          <ContactForm />
        </div>
        <div className="mapa">
          <iframe src={MAP_EMBED} title={t('con.map')} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
    </section>
  )
}
