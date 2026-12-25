import type { Project } from '../content'
import postData from './posts.json'
import cv from '../../cv/cv.json'
import { job } from './cv'
import cvPdf from '../assets/kacper-borowiec-herej-cv.pdf'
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
  name: cv.name,
  role: cv.title,
  // Homepage title cycles through these after "Product", then settles on the first.
  roleWords: ['Designer', 'Manager', 'Owner', 'Builder'],
  intro: cv.summary,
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
  cv: { href: cvPdf, filename: `${cv.name} ${cv.title}.pdf`.replaceAll(' ', '_') },
  email: cv.email,
  linkedin: cv.linkedin,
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

const sevenN = job('7N / Darize')
const rossmann = job('Rossmann')
const falck = job('Falck')

export const projects: PortfolioProject[] = [
  {
    slug: 'darize',
    title: 'Darize',
    label: `${sevenN.role} · ${sevenN.company} · ${sevenN.dates}`,
    summary: 'Design and product ownership of two internal products, covering AI-supported CV processing, self-service invoicing and internal ticketing.',
    image: { src: mydarizeSplash, alt: '“5× faster candidate delivery”: a calendar with four days crossed out and one ticked, the myDarize Parse CV dialog, a finished CV card and a “Ready for the client” badge, with the subtitle “Five days to one with automatic AI CV parsing”' },
    highlights: sevenN.bullets,
    studies: ['mydarize', 'time-reporting'],
  },
  {
    slug: 'rossmann',
    title: 'Rossmann',
    label: `${rossmann.role} · ${rossmann.dates}`,
    summary: 'Turned a loyalty-gift campaign across Poland into an internal store tool integrated with point-of-sale systems.',
    image: { src: rossmannHero, alt: '“Gifts for loyal customers”: a gift box with sparkles and three Rossmann phone screens for identifying a customer, confirming a gift and choosing from the gift list' },
    highlights: rossmann.bullets,
    studies: ['rossmann'],
  },
  {
    slug: 'falck',
    title: 'Falck',
    label: `${falck.role} · ${falck.dates}`,
    summary: 'A patient-facing mobile app concept for booking and tracking medical transport, aiming to reduce calls to the call centre.',
    image: { src: falckHero, alt: '“Uber for Ambulance”: an ambulance and three Falck app screens for bookings, live driver tracking and ride feedback' },
    highlights: falck.bullets,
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
