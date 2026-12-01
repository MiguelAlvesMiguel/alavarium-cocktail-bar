export const PHONE_DISPLAY = '+351 918 489 986'
export const PHONE_TEL = '+351918489986'
export const MAPS =
  'https://www.google.com/maps/place/Alavarium+Cocktail+Bar/@40.6412,-8.6538,17z/data=!4m6!3m5!1s0xd2398033df80d7f:0xe8dde7e6b0398a7a!8m2!3d40.6428084!4d-8.6563199!16s%2Fg%2F11ckvlf0rn'
export const MAP_EMBED = 'https://www.google.com/maps?q=Alavarium+Cocktail+Bar,+R.+do+Lavadouro+2,+Aveiro&z=17&output=embed'
export const INSTAGRAM = 'https://www.instagram.com/alavariumcocktailbar/'
export const FACEBOOK = 'https://www.facebook.com/AlavariumCocktailBar/'
export const TRIPADVISOR =
  'https://www.tripadvisor.com/Restaurant_Review-g189140-d21046543-Reviews-Alavarium_Cocktail_Bar-Aveiro_Aveiro_District_Northern_Portugal.html'
export const COMPLAINTS = 'https://www.livroreclamacoes.pt/Inicio/'

// Opening hours, index 0 = Sunday. Minutes from midnight; a close after midnight is past 1440.
export const HOURS: (null | [number, number])[] = [null, [630, 1200], [630, 1560], [630, 1560], [630, 1560], [630, 1560], [630, 1560]]

// Open or closed is always worked out in Lisbon time, never in the visitor's own time zone.
export function lisbonNow(now = new Date()) {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now)
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, min: (Number(get('hour')) % 24) * 60 + Number(get('minute')) }
}

export function openState(now = new Date()): { open: boolean; day: number } {
  const { day, min } = lisbonNow(now)
  const today = HOURS[day]
  const y = HOURS[(day + 6) % 7]
  if (y && y[1] > 1440 && min < y[1] - 1440) return { open: true, day }
  return { open: !!today && min >= today[0] && min < today[1], day }
}
