// Real Google reviews of Alavarium Cocktail Bar. Every card links to that exact review on Google.
export interface Review { author: string; text: string; url: string }

const u = (a: string, b: string) =>
  `https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1s${a}!2m1!1s0x0:0xe8dde7e6b0398a7a!3m1!1s2@1:${b}%7C%7C?hl=en`

export const reviews: Review[] = [
  {
    author: 'Jeff White',
    text: 'Great cocktails and knowledgeable bartenders. Large gin selection. Even had some mezcal which has been hard to find. Has an outdoor patio area as well. The shrimp appetizer was very tasty.',
    url: u('ChZDSUhNMG9nS0VJQ0FnSURlc3RiOVF3EAE', 'CIHM0ogKEICAgIDestb9Qw'),
  },
  {
    author: 'Filipe Meliciano',
    text: 'Great place for a drink or a quick bite. The selection of alcohols is astonishing, from gins to whiskeys, and other tequilas or rhums. There’s something for everyone. The food menu is good too, with interesting "katsu sando", Japanese style sandwiches. All that in a pleasant warm place.',
    url: u('ChZDSUhNMG9nS0VJQ0FnSUMtcWVfa0RBEAE', 'CIHM0ogKEICAgIC-qe_kDA'),
  },
  {
    author: 'Chris Carswell',
    text: 'Ok, this is my spot! Friendly staff, great drinks and nice atmosphere. You have to try their bruschettas, TASTY! Also ask for the different dipping sauces for the wings. Homemade and very good!',
    url: u('ChZDSUhNMG9nS0VJQ0FnSURqcXRUOEdnEAE', 'CIHM0ogKEICAgIDjqtT8Gg'),
  },
  {
    author: 'Sam Van Dweller',
    text: 'Fabulous bar with great drinks and snacks. We enjoyed a couple of cocktails, some craft beers and some tapas. Lovely friendly staff and great vibe.',
    url: u('ChdDSUhNMG9nS0VJQ0FnSUNlMnZ6cnpRRRAB', 'CIHM0ogKEICAgICe2vzrzQE'),
  },
  {
    author: 'Bill Bartlow',
    text: 'Went here for a pre-dinner cocktail. Awesome, amazing gin selection and the bar tender was great and made a super yummy martini!',
    url: u('ChZDSUhNMG9nS0VJQ0FnSUNScHZ1cEtBEAE', 'CIHM0ogKEICAgICRpvupKA'),
  },
  {
    author: 'Laurent Viau-Lapointe',
    text: 'Great place! It was perfect for late afternoon beers and snacks. For such a touristy city and area, everything was fairly priced. Service and tapas were great. I will come back! Thanks!',
    url: u('ChZDSUhNMG9nS0VJQ0FnSUNPX2RDSEVnEAE', 'CIHM0ogKEICAgICO_dCHEg'),
  },
]
