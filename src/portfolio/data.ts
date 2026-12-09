import type { Project } from '../content'
import postData from './posts.json'
import cvPdf from '../assets/kacper-borowiec-herej-senior-product-manager-cv.pdf'
import portrait from '../assets/portrait.png'
import mydarizeUpload from '../assets/case-studies/mydarize-upload.png'
import rossmannHero from '../assets/case-studies/rossmann-hero.webp'
import falckHero from '../assets/case-studies/falck-hero.webp'
import workspace from '../assets/workspace.jpg'

export const profile = {
  name: 'Kacper Borowiec-Herej',
  role: 'Product Manager',
  tagline: 'From complex problems to working products.',
  summary: 'Combining 12 years of digital product experience with product ownership, design and AI-assisted development.',
  intro: 'Over 12 years, I have progressed from UX research and product design into product ownership. At 7N, I took responsibility for two internal products serving 1,600 consultants and dozens of recruitment professionals, leading a six-person cross-functional team. My design background helps me connect user needs with business priorities.',
  portrait,
  cv: { href: cvPdf, filename: 'Kacper_Borowiec-Herej_Senior_Product_Manager.pdf' },
  email: 'kacperborowiec@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kacperborowiec/',
  github: 'https://github.com/Boroviec',
}

type Image = { src: string; alt: string }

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

export const featured: PortfolioProject = {
  slug: 'darize',
  title: 'Darize / My7N / AgentHub',
  label: 'Product Owner & Senior UX Designer · 7N / Darize · 2019 – present',
  summary: 'Product ownership of two internal products serving 1,600 consultants and dozens of recruitment professionals, delivered with a six-person cross-functional team.',
  image: { src: mydarizeUpload, alt: 'myDarize CV upload dialog with guidance for choosing a suitable PDF' },
  highlights: [
    'Progressed from UX Designer to Product Owner of My7N and AgentHub, managing roadmap, prioritisation, backlog and delivery for a six-person cross-functional team.',
    'Owned products serving 1,600 consultants and dozens of recruitment professionals, supporting recruitment workflows and tens of thousands of candidate profiles.',
    'Led stakeholder interviews and discovery to identify high-impact opportunities across recruitment, finance and internal operations.',
    'Made the case to automate applicant setup as well as CV entry; CV import adoption reached 70%.',
    'Facilitated team experimentation with AI and its adoption in everyday product development.',
  ],
  studies: ['mydarize', 'time-reporting'],
}

export const projects: PortfolioProject[] = [
  {
    slug: 'rossmann',
    title: 'Rossmann',
    label: 'UX / Product Designer · 2023',
    summary: 'Turned a loyalty-gift campaign across Poland into an internal store tool integrated with point-of-sale systems.',
    image: { src: rossmannHero, alt: 'Rossmann gift-management designs for customer identification, gift selection and confirmation' },
    highlights: [
      'Defined requirements, conducted in-store research and designed an internal promotional gift management platform integrated with point-of-sale systems during a two-month engagement.',
      'Aligned data flows and edge cases across teams.',
      'The platform supported distribution of hundreds of thousands of promotional gifts across Poland.',
    ],
    studies: ['rossmann'],
  },
  {
    title: 'Life Calendar',
    label: 'Independent project · AI-assisted development',
    summary: 'A life goals and activity tracker, built independently using AI-assisted coding.',
  },
]

export const moreProjects: PortfolioProject[] = [
  {
    slug: 'falck',
    title: 'Falck',
    label: 'Product Designer · 2022',
    summary: 'A patient-facing mobile app concept for booking and tracking medical transport, aiming to reduce calls to the call centre.',
    image: { src: falckHero, alt: 'Falck patient transport app overview' },
    highlights: [
      'Facilitated product discovery through stakeholder workshops, requirements gathering, prototyping and usability testing.',
      'Designed a patient-facing mobile app concept for booking and managing medical transportation to hospitals, aiming to reduce the need to contact the call centre.',
      'Prepared validated designs for engineering handover.',
    ],
    studies: ['falk'],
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
  title: 'Interactive portfolio',
  summary: 'Something a little different — explore my interactive portfolio.',
  image: { src: workspace, alt: 'Illustrated workspace from the interactive portfolio' },
}

export const caseStudyProjects = [featured, ...projects, ...moreProjects].filter((project) => project.slug)

export type Post = { slug: string; title: string; date: string; summary: string; paragraphs: string[] }

// Add posts to posts.json; the blog appears once the list is not empty.
export const posts: Post[] = postData
