import type { Project } from '../content'
import postData from './posts.json'
import cvPdf from '../assets/kacper-borowiec-herej-senior-product-manager-cv.pdf'
import portrait from '../assets/portrait.webp'
import sunsetVisor from '../assets/glasses/sunset-visor.jpg'
import pixelShades from '../assets/glasses/pixel-shades.jpg'
import glassesRound from '../assets/glasses/round.webp'
import glassesSquare from '../assets/glasses/square.webp'
import glassesBrowline from '../assets/glasses/browline.webp'
import glassesAviator from '../assets/glasses/aviator.webp'
import glassesStars from '../assets/glasses/stars.webp'
import mydarizeSplash from '../assets/case-studies/mydarize-splash.webp'
import rossmannHero from '../assets/case-studies/rossmann-splash.webp'
import falckHero from '../assets/case-studies/falck-splash.webp'
import workspace from '../assets/workspace-drawing.webp'

export const profile = {
  name: 'Kacper Borowiec-Herej',
  role: 'Product Manager',
  // Homepage title cycles through these after "Product"; the first is the default.
  roleWords: ['Manager', 'Vibe Coder', 'Designer'],
  intro: 'Over 12 years, I have progressed from UX research and product design into product ownership. At 7N, I took responsibility for two internal products serving 1,600 consultants and dozens of recruitment professionals, leading a six-person cross-functional team. My design background helps me connect user needs with business priorities with new AI capabilities.',
  portrait,
  // "Fix the glasses" cycles through these AI-edited portraits; only the glasses differ.
  glasses: [
    { src: portrait, label: 'original glasses' },
    { src: sunsetVisor, label: 'sunset mirrored visor' },
    { src: pixelShades, label: 'pixelated deal-with-it shades' },
    { src: glassesStars, label: 'star-shaped party glasses' },
    { src: glassesAviator, label: 'aviator glasses' },
    { src: glassesRound, label: 'levelled round glasses' },
    { src: glassesBrowline, label: 'browline glasses' },
    { src: glassesSquare, label: 'rounded-square glasses' },
  ],
  cv: { href: cvPdf, filename: 'Kacper_Borowiec-Herej_Senior_Product_Manager.pdf' },
  email: 'kacperborowiec@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kacperborowiec/',
  github: 'https://github.com/Boroviec',
}

type Image = { src: string; alt: string }

// The owner's view-only share link; anyone with it can read the calendar, including daily notes.
export const lifeCalendarViewUrl = 'https://calendar.kacperborowiecherej.com/?view=eh65pRDKCwN2Iy7qBml1UqituLz2'

export type PortfolioProject = {
  title: string
  label: string
  summary: string
  image?: Image
  slug?: string
  links?: { href: string; label: string }[]
  highlights?: string[]
  studies?: Project[]
}

export const projects: PortfolioProject[] = [
  {
    slug: 'darize',
    title: 'Darize / My7N / AgentHub',
    label: 'Product Owner & Senior UX Designer · 7N / Darize · 2019 – present',
    summary: 'Product ownership of two internal products serving 1,600 consultants and dozens of recruitment professionals, delivered with a six-person cross-functional team.',
    image: { src: mydarizeSplash, alt: '“5× faster to the client”: a smiling calendar with four days crossed out and one ticked, the myDarize Parse CV dialog, a finished CV card and a “Ready for the client” badge, with the subtitle “Five days to one with automatic AI CV parsing”' },
    highlights: [
      'Progressed from UX Designer to Product Owner of My7N and AgentHub, managing roadmap, prioritisation, backlog and delivery for a six-person cross-functional team.',
      'Owned products serving 1,600 consultants and dozens of recruitment professionals, supporting recruitment workflows and tens of thousands of candidate profiles.',
      'Led stakeholder interviews and discovery to identify high-impact opportunities across recruitment, finance and internal operations.',
      'Defined and designed automatic AI CV parsing (OCR plus an OpenAI model) for new consultants; presenting a candidate went from five days to one, within the client’s 24-hour window, and hands-on CV work from 40 minutes to 5.',
      'Facilitated team experimentation with AI and its adoption in everyday product development.',
    ],
    studies: ['mydarize', 'time-reporting'],
  },
  {
    slug: 'rossmann',
    title: 'Rossmann',
    label: 'UX / Product Designer · 2023',
    summary: 'Turned a loyalty-gift campaign across Poland into an internal store tool integrated with point-of-sale systems.',
    image: { src: rossmannHero, alt: '“Gifts for loyal customers”: a smiling gift box with sparkles and three Rossmann phone screens for identifying a customer, confirming a gift and choosing from the gift list' },
    highlights: [
      'Defined requirements, conducted in-store research and designed an internal promotional gift management platform integrated with point-of-sale systems during a two-month engagement.',
      'Aligned data flows and edge cases across teams.',
      'The platform supported distribution of hundreds of thousands of promotional gifts across Poland.',
    ],
    studies: ['rossmann'],
  },
  {
    slug: 'falck',
    title: 'Falck',
    label: 'Product Designer · 2022',
    summary: 'A patient-facing mobile app concept for booking and tracking medical transport, aiming to reduce calls to the call centre.',
    image: { src: falckHero, alt: '“Uber for Ambulance”: a smiling ambulance and three Falck app screens for bookings, live driver tracking and ride feedback' },
    highlights: [
      'Facilitated product discovery through stakeholder workshops, requirements gathering, prototyping and usability testing.',
      'Designed a patient-facing mobile app concept for booking and managing medical transportation to hospitals, aiming to reduce the need to contact the call centre.',
      'Prepared validated designs for engineering handover.',
    ],
    studies: ['falk'],
  },
]

export const moreProjects: PortfolioProject[] = [
  {
    slug: 'life-calendar',
    title: 'Life Calendar',
    label: 'Independent project · AI-assisted development · 2026',
    summary: 'A daily habit tracker with a year heatmap and view-only sharing, taken from first scaffold to a live app in a day with AI coding agents.',
    highlights: [
      'Owned the product end to end: outcome, scope, rules and review of every change; Claude and OpenAI coding agents wrote the code.',
      'Year heatmap of daily activities, exercises and steps, with a one-tap phone shortcut into today’s entry.',
      'The app only lets me edit today and yesterday, keeping the record honest.',
      'View-only link sharing without sign-in, protected by access rules and revocable at any time.',
      'Used daily and shared with friends and family.',
    ],
    links: [{ href: lifeCalendarViewUrl, label: 'Open calendar (view only)' }],
    studies: ['mycalendar'],
  },
  {
    title: 'AI development harness',
    label: 'Independent project · 2026',
    summary: 'A repository-based development harness for specialised AI agents, with structured context, implementation and verification workflows.',
  },
  {
    title: 'Malachit',
    label: 'Independent project · AI-assisted development',
    summary: 'A website for a psychotherapy practice, Centrum Terapii Malachit.',
    links: [{ href: 'https://www.ctmalachit.pl/', label: 'Visit website' }],
  },
  {
    title: 'Pokédex',
    label: 'Independent project · AI-assisted development',
    summary: 'PokeWall, a Pokémon card collection tool.',
    links: [
      { href: 'https://boroviec.github.io/PokeWall/', label: 'Open app' },
      { href: 'https://github.com/Boroviec/PokeWall', label: 'Source' },
    ],
  },
]

export const interactive = {
  title: 'Workspace',
  summary: 'Experiments with a digital representation of my workspace.',
  image: { src: workspace, alt: 'Pencil drawing of my desk and workspace' },
}

export const caseStudyProjects = [...projects, ...moreProjects].filter((project) => project.slug)

export type Post = { slug: string; title: string; date: string; summary: string; paragraphs: string[] }

// Add posts to posts.json; the blog appears once the list is not empty.
export const posts: Post[] = postData
