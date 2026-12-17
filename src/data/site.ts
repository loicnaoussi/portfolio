/**
 * Public contact details: only what Loïc chose to publish (no phone number). The Gmail address
 * was already public on his previous site; switch to hello@<domain> once a domain is bought.
 */
export const email = 'naoussiloicjoel@gmail.com';

export const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/lo%C3%AFc-joel-naoussi-178a9a454' },
  { label: 'GitHub', href: 'https://github.com/loicnaoussi' },
  { label: 'Upwork', href: 'https://www.upwork.com/freelancers/~016071152f547af291' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@fores_0' },
  { label: 'Facebook', href: 'https://www.facebook.com/loic.joel.naoussi' },
] as const;

/** Month the content was last reviewed (update with each monthly PR). */
export const lastUpdated = '2026-12';

/** Smaller public repositories listed under the project cards. */
export const repos = [
  {
    name: 'repo-doctor',
    lang: 'TypeScript',
    en: 'A checkup for public repositories: what a new contributor would hit first.',
    fr: "Bilan d'un dépôt public : ce qu'un nouveau contributeur rencontre en premier.",
  },
  {
    name: 'analytics',
    lang: 'Python',
    en: 'Analytics of Hiero organisation activity and contributor diversity.',
    fr: "Analyses de l'activité et de la diversité des contributeurs de l'organisation Hiero.",
  },
  {
    name: 'FAMILLI',
    lang: 'Dart',
    en: 'Flutter mobile app to run family life in one place.',
    fr: 'Application mobile Flutter pour organiser la vie de famille.',
  },
  {
    name: 'taxijaune',
    lang: 'Flutter',
    en: 'Front end of a taxi app built with Flutter.',
    fr: "Interface d'une application de taxi avec Flutter.",
  },
  { name: 'chess-calendar', lang: 'HTML', en: 'Chess calendar.', fr: "Calendrier d'échecs." },
  {
    name: 'verif-mot-de-passe',
    lang: 'JavaScript',
    en: 'Password strength checker in JavaScript.',
    fr: 'Vérificateur de force de mot de passe en JavaScript.',
  },
] as const;
