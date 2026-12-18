// src/data/donationData.js

/** Paliers de don en XOF */
export const DONATION_TIERS = [
  {
    id:      'tier-1',
    amount:  500,
    label:   '500 XOF',
    title:   'Soutien Vert',
    emoji:   '🌱',
    impact:  'Permet de planter 10 arbres endémiques dans nos zones de reboisement.',
    color:   'border-green-200 hover:border-green-400',
    selected:'border-green-600 bg-green-50 ring-2 ring-green-500',
  },
  {
    id:      'tier-2',
    amount:  1000,
    label:   '1 000 XOF',
    title:   'Protecteur',
    emoji:   '🌿',
    impact:  'Finance une journée de sensibilisation environnementale pour une communauté.',
    color:   'border-blue-200 hover:border-blue-400',
    selected:'border-blue-600 bg-blue-50 ring-2 ring-blue-500',
    popular: true,
  },
  {
    id:      'tier-3',
    amount:  2500,
    label:   '2 500 XOF',
    title:   'Ambassadeur',
    emoji:   '🌍',
    impact:  'Couvre la formation d\'un agriculteur aux techniques agroécologiques résilientes.',
    color:   'border-amber-200 hover:border-amber-400',
    selected:'border-amber-600 bg-amber-50 ring-2 ring-amber-500',
  },
  {
    id:      'tier-4',
    amount:  5000,
    label:   '5 000 XOF',
    title:   'Bienfaiteur',
    emoji:   '🏆',
    impact:  'Permet la construction d\'un point d\'eau potable pour une famille rurale.',
    color:   'border-purple-200 hover:border-purple-400',
    selected:'border-purple-600 bg-purple-50 ring-2 ring-purple-500',
  },
]

export const MIN_AMOUNT = 1

/** Impacts globaux affichés sur la page de don */
export const DONATION_IMPACTS = [
  { value: '12 000+', label: 'Bénéficiaires directs',     icon: '👥' },
  { value: '520 ha',  label: 'Hectares reboisés',          icon: '🌳' },
  { value: '15+',     label: 'Projets environnementaux',   icon: '📋' },
  { value: '7',       label: 'Préfectures couvertes',      icon: '📍' },
]

/** Témoignages courts pour la page de don */
export const DONOR_TESTIMONIALS = [
  {
    text: "Soutenir ONG  C.E.G, c'est investir directement dans l'avenir de nos forêts guinéennes.",
    author: 'Kadiatou S., donatrice',
  },
  {
    text: "Une organisation sérieuse, transparente et dont l'impact est visible sur le terrain.",
    author: 'Mamadou B., partenaire',
  },
]
