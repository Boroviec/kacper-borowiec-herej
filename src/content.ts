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
    description: 'UX Designer · 2022',
    paragraphs: [],
  },
  mydarize: {
    name: 'MyDarize',
    logo: darizeLogo,
    subtitle: 'Consultant attraction/retention platform',
    description: 'Product Owner & Product Designer',
    paragraphs: [],
  },
  rossmann: {
    name: 'Rossmann',
    logo: rossmannLogo,
    subtitle: 'Inventory management system',
    description: 'UX / Product Designer · 2023',
    paragraphs: [
      'Defined requirements, conducted in-store research and designed an internal promotional gift management platform integrated with point-of-sale systems during a two-month engagement.',
      'Aligned data flows and edge cases across teams; the platform supported distribution of hundreds of thousands of promotional gifts across Poland.',
    ],
  },
  zone: {
    name: 'ZONE',
    logo: zoneLogo,
    subtitle: 'Air quality app',
    description: 'UX Designer · 2020',
    paragraphs: [],
  },
  'time-reporting': {
    name: '7N',
    logo: null,
    subtitle: 'Time reporting & self-invoicing',
    description: 'Senior UX Designer · 2021 – present',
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
    quote: 'Kacper is more interested in making the product better than in proving himself right.',
    boardExcerpt: 'Kacper is more interested in making the product better than in proving himself right.',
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
    quote: 'Kacper has a talent for making complicated problems feel surprisingly simple.',
    boardExcerpt: 'making complicated problems feel surprisingly simple',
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
    quote: "Kacper doesn't just design solutions — he challenges assumptions and makes sure we're solving the right problems.",
    boardExcerpt: 'he challenges assumptions',
    photo: piotrPhoto,
    boardPhoto: piotrColor,
    linkedin: 'https://www.linkedin.com/in/piotr-w-1a39b1111/',
  },
  {
    name: 'Kamil Kaminski',
    quote: 'Kacper is someone you can trust to challenge your ideas, improve them, and help bring them to life.',
    boardExcerpt: 'challenge your ideas, improve them, and help bring them to life',
    boardPhoto: kamilColor,
    linkedin: 'https://www.linkedin.com/in/kamil-kami%C5%84ski-73a698122/',
  },
]
