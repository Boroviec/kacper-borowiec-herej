import falckLogo from './assets/project-logos/falck.png'
import darizeLogo from './assets/project-logos/darize.png'
import rossmannLogo from './assets/project-logos/rossmann.png'
import zoneLogo from './assets/project-logos/zone.png'
import krzysztofPhoto from './assets/testimonials/krzysztof-krzeszowski.webp'
import sebastianPhoto from './assets/testimonials/sebastian-denis.webp'
import lukaszPhoto from './assets/testimonials/lukasz-dworak.webp'
import piotrPhoto from './assets/testimonials/piotr-wronski.webp'
import katarzynaPhoto from './assets/testimonials/katarzyna-borys.webp'
import joannaPhoto from './assets/testimonials/joanna-zabawa-kalinowska.webp'
import tomaszPhoto from './assets/testimonials/tomasz-kowacki.webp'
import krzysztofColor from './assets/testimonials/krzysztof-krzeszowski-board.webp'
import sebastianColor from './assets/testimonials/sebastian-denis-board.webp'
import lukaszColor from './assets/testimonials/lukasz-dworak-board.webp'
import piotrColor from './assets/testimonials/piotr-wronski-board.webp'
import katarzynaColor from './assets/testimonials/katarzyna-borys-board.webp'
import joannaColor from './assets/testimonials/joanna-zabawa-kalinowska-board.webp'
import tomaszColor from './assets/testimonials/tomasz-kowacki-board.webp'
import kamilColor from './assets/testimonials/kamil-kaminski-board.webp'

export const projects = {
  falk: {
    name: 'Falck',
    logo: falckLogo,
    subtitle: 'Uber for Ambulance',
    description: 'Product Designer · 2022',
    paragraphs: [],
  },
  mydarize: {
    name: 'MyDarize',
    logo: darizeLogo,
    subtitle: 'Consultant attraction/retention platform',
    description: 'Senior Product Designer & Product Owner',
    paragraphs: [],
  },
  rossmann: {
    name: 'Rossmann',
    logo: rossmannLogo,
    subtitle: 'Loyalty gift management',
    description: 'Product Designer · 2023',
    paragraphs: [],
  },
  zone: {
    name: 'ZONE',
    logo: zoneLogo,
    subtitle: 'Air quality app',
    description: 'UX Designer · 2020',
    paragraphs: [],
  },
  mycalendar: {
    name: 'Life Calendar',
    logo: null,
    subtitle: 'Personal habit tracker',
    description: 'Independent project · 2026',
    paragraphs: [],
  },
  'time-reporting': {
    name: '7N',
    logo: null,
    subtitle: 'Time reporting & self-invoicing',
    description: 'Senior Product Designer · 2021 – present',
    paragraphs: [],
  },
} as const

export type Project = keyof typeof projects

export type Testimonial = {
  photo?: string
  boardPhoto?: string
  quote: string
  boardExcerpt?: string
  name: string
  role?: string
  highlight?: string
  linkedin?: string
}

export const testimonials: Testimonial[] = [
  {
    name: 'Krzysztof Krzeszowski',
    quote: 'Kacper brings clarity to complex projects, takes ownership, and keeps the team focused on what matters.',
    boardExcerpt: 'Kacper brings clarity to complex projects',
    photo: krzysztofPhoto,
    boardPhoto: krzysztofColor,
    linkedin: 'https://www.linkedin.com/in/krzysztof-krzeszowski-6046781/',
  },
  {
    name: 'Tomasz Kowacki',
    quote: 'Kacper never loses sight of the bigger picture, even when working on the smallest details.',
    boardExcerpt: 'never loses sight of the bigger picture',
    photo: tomaszPhoto,
    boardPhoto: tomaszColor,
  },
  {
    name: 'Sebastian Denis',
    quote: 'Kacper knows when to challenge an idea and when to turn it into reality.',
    boardExcerpt: 'Kacper knows when to challenge an idea',
    photo: sebastianPhoto,
    boardPhoto: sebastianColor,
    linkedin: 'https://www.linkedin.com/in/sebastian-denis-0a1782153/',
  },
  {
    name: 'Łukasz Dworak',
    quote: 'He doesn’t wait for opportunities to improve things — he creates them.',
    boardExcerpt: 'He doesn’t wait for opportunities to improve things — he creates them.',
    photo: lukaszPhoto,
    boardPhoto: lukaszColor,
    linkedin: 'https://www.linkedin.com/in/dworak-lukasz/',
  },
  {
    name: 'Joanna Zabawa-Kalinowska',
    quote: 'You can trust Kacper to understand, improve and bring to life your ideas.',
    boardExcerpt: 'You can trust Kacper to understand, improve and bring to life your ideas.',
    photo: joannaPhoto,
    boardPhoto: joannaColor,
    linkedin: 'https://www.linkedin.com/in/joanna-zabawa-kalinowska/',
  },
  {
    name: 'Katarzyna Borys',
    quote: 'His curiosity is contagious and pushes the entire team to think differently.',
    boardExcerpt: 'His curiosity is contagious',
    highlight: 'think differently.',
    role: 'Product Owner @Darize',
    photo: katarzynaPhoto,
    boardPhoto: katarzynaColor,
    linkedin: 'https://www.linkedin.com/in/katarzyna-borys-5383804a/',
  },
  {
    name: 'Piotr Wroński',
    quote: 'Kacper makes innovation practical rather than theoretical.',
    boardExcerpt: 'Kacper makes innovation practical rather than theoretical.',
    photo: piotrPhoto,
    boardPhoto: piotrColor,
    linkedin: 'https://www.linkedin.com/in/piotr-w-1a39b1111/',
  },
  {
    name: 'Kamil Kaminski',
    quote: 'Kacper finds smarter ways to solve problems.',
    boardExcerpt: 'finds smarter ways to solve problems',
    boardPhoto: kamilColor,
    linkedin: 'https://www.linkedin.com/in/kamil-kami%C5%84ski-73a698122/',
  },
]
