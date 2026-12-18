export const primaryTabs = [
  { id: 'home', label: 'Bosh sahifa' },
  { id: 'games', label: 'O‘yinlar' },
  { id: 'play', label: 'O‘ynash' },
  { id: 'rank', label: 'Reyting' },
  { id: 'profile', label: 'Profil' },
] as const
export type PrimaryTab = (typeof primaryTabs)[number]['id']
