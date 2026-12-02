import { useEffect, useMemo, useRef } from 'react'
import { useI18n } from './i18n'
import { menuCategories, tr } from './data/menu'
import { COMPLAINTS, FACEBOOK, INSTAGRAM, MAPS, PHONE_DISPLAY, PHONE_TEL } from './data/site'
import { isNatal } from './season'
import { openingWanted, playOpening, type Snow } from './intro'
import { startSnow } from './snow'
import { Brand, I, LangSwitch, Link, NAV, Navbar, usePath, useReveal } from './ui'
import { Contact, Gallery, Hero, MenuHome, MenuList, Reviews, Signatures } from './sections'

/* ───────────── footer ───────────── */
function Footer({ go, slim = false }: { go: (t: string) => void; slim?: boolean }) {
  const { t } = useI18n()
  return (
    <footer className="overflow-hidden bg-ink text-bone">
      {!slim && (
        <div className="mx-auto max-w-[2200px] px-5 pt-20 sm:px-8 lg:px-[4vw]">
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
        <div className="mx-auto flex max-w-[2200px] flex-col gap-3 px-5 py-6 text-[13px] text-bone/60 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-[4vw]">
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
            <MenuList id={c.id} cols />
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
