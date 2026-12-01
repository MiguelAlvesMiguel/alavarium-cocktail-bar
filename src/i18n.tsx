import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'pt' | 'en'

const T = {
  'nav.menu': ['Menu', 'Menu'],
  'nav.signatures': ['Autorais', 'Signatures'],
  'nav.gallery': ['Galeria', 'Gallery'],
  'nav.reviews': ['Testemunhos', 'Reviews'],
  'nav.contact': ['Contacto', 'Contact'],
  'nav.full': ['Menu completo', 'Full menu'],
  'nav.open': ['Abrir menu', 'Open menu'],
  'nav.close': ['Fechar menu', 'Close menu'],
  'hero.tag': ['Cocktail & Wine Bar · Aveiro', 'Cocktail & Wine Bar · Aveiro'],
  'hero.sub': [
    'Noites elegantes, cocktails autorais e ambiente intimista no coração de Aveiro.',
    'Elegant nights, signature cocktails and an intimate setting in the heart of Aveiro.',
  ],
  'hero.menu': ['Ver o menu', 'See the menu'],
  'hero.loc': ['Ver localização', 'See location'],
  'hero.find': ['Encontra-nos em', 'Find us on'],
  'open.now': ['Aberto agora', 'Open now'],
  'open.closed': ['Fechado agora', 'Closed now'],
  'open.today': ['Hoje', 'Today'],
  'band.1': ['Cocktails autorais', 'Signature cocktails'],
  'band.2': ['Vinhos selecionados', 'Curated wines'],
  'band.3': ['Clássicos', 'Classics'],
  'band.4': ['Spirits', 'Spirits'],
  'band.5': ['Sem álcool', 'Non-alcoholic'],
  'band.6': ['No coração de Aveiro', 'In the heart of Aveiro'],
  'sig.kicker': ['Cocktails autorais', 'Signature cocktails'],
  'sig.title': ['Os autorais da casa', 'The house signatures'],
  'sig.body': [
    'Criações exclusivas da nossa equipa, com ingredientes premium e técnicas modernas de mixologia.',
    'Exclusive creations by our team, with premium ingredients and modern mixology techniques.',
  ],
  'menu.kicker': ['Menu', 'Menu'],
  'menu.title': ['O Nosso Menu', 'Our Menu'],
  'menu.sub': ['Cocktails autorais, clássicos, vinhos e spirits selecionados.', 'Signature cocktails, classics, curated wines and spirits.'],
  'menu.full': ['Ver menu completo', 'View full menu'],
  'menu.note': ['Preços em euros. IVA incluído. O menu pode sofrer alterações.', 'Prices in euros. VAT included. The menu is subject to change.'],
  'menu.back': ['Voltar ao site', 'Back to site'],
  'gal.kicker': ['Galeria', 'Gallery'],
  'gal.title': ['Momentos & Sabores', 'Moments & Flavours'],
  'gal.ig': ['Ver mais no Instagram', 'See more on Instagram'],
  'gal.photo': ['Fotografia do Alavarium', 'Alavarium photo'],
  'gal.video': ['Ver vídeo', 'Play video'],
  'gal.close': ['Fechar', 'Close'],
  'gal.prev': ['Anterior', 'Previous'],
  'gal.next': ['Seguinte', 'Next'],
  'rev.kicker': ['Testemunhos', 'Reviews'],
  'rev.title': ['O que dizem os nossos clientes', 'What our guests say'],
  'rev.google': ['Ver no Google', 'View on Google'],
  'rev.source': ['Avaliação no Google', 'Google review'],
  'rev.less': ['Fechar', 'Close'],
  'con.kicker': ['Contacto', 'Contact'],
  'con.title': ['Visita-nos', 'Visit us'],
  'con.address': ['Morada', 'Address'],
  'con.directions': ['Obter direções', 'Get directions'],
  'con.phone': ['Telefone', 'Phone'],
  'con.hours': ['Horário', 'Opening hours'],
  'con.closed': ['Encerrado', 'Closed'],
  'con.social': ['Redes sociais', 'Social media'],
  'con.send': ['Enviar mensagem', 'Send a message'],
  'con.sendBody': ['Dúvidas ou sugestões? Escreve-nos, respondemos por e-mail.', 'Questions or suggestions? Write to us, we reply by email.'],
  'con.name': ['Nome', 'Name'],
  'con.email': ['E-mail', 'Email'],
  'con.message': ['Mensagem', 'Message'],
  'con.submit': ['Enviar', 'Send'],
  'con.sending': ['A enviar…', 'Sending…'],
  'con.errName': ['Indica o teu nome.', 'Please enter your name.'],
  'con.errEmail': ['Indica um e-mail para podermos responder.', 'Please enter an email so we can reply.'],
  'con.errMessage': ['Escreve a tua mensagem.', 'Please write your message.'],
  'con.errSubmit': [
    'Não foi possível enviar. Tenta outra vez ou contacta-nos nas redes sociais.',
    'Could not send. Please try again or reach out on social media.',
  ],
  'con.ok': ['Mensagem enviada. Obrigado, vamos responder em breve.', 'Message sent. Thank you, we will get back to you shortly.'],
  'con.map': ['Localização do Alavarium Cocktail Bar', 'Alavarium Cocktail Bar location'],
  'con.photo': ['A esplanada do Alavarium, em Aveiro', 'The Alavarium terrace, in Aveiro'],
  'foot.blurb': ['Cocktails autorais e vinhos selecionados no coração de Aveiro, Portugal.', 'Signature cocktails and curated wines in the heart of Aveiro, Portugal.'],
  'foot.rights': ['Todos os direitos reservados.', 'All rights reserved.'],
  'foot.complaints': ['Livro de Reclamações', 'Complaints Book'],
  'foot.credit': ['Website criado por', 'Website by'],
  'foot.top': ['Voltar ao topo', 'Back to top'],
} as const

export type Key = keyof typeof T
export const DAYS: Record<Lang, string[]> = {
  pt: ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }>({ lang: 'pt', setLang: () => {}, t: (k) => k })

export function I18n({ children }: { children: ReactNode }) {
  // Portuguese by default, always. Only an explicit choice switches to English.
  const [lang, setLang] = useState<Lang>(() => {
    try { return localStorage.getItem('alavarium-lang') === 'en' ? 'en' : 'pt' } catch { return 'pt' }
  })
  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en'
    try { localStorage.setItem('alavarium-lang', lang) } catch { /* private mode */ }
  }, [lang])
  return <Ctx.Provider value={{ lang, setLang, t: (k) => T[k][lang === 'pt' ? 0 : 1] }}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)

export const price = (v: number, lang: Lang) =>
  lang === 'pt' ? `${v.toFixed(Number.isInteger(v) ? 0 : 2).replace('.', ',')} €` : `€${v.toFixed(Number.isInteger(v) ? 0 : 2)}`
