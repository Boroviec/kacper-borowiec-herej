import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const site = await readFile('dist/index.html', 'utf8')
const room = await readFile('dist/interactive/index.html', 'utf8')
const posts = JSON.parse(await readFile('src/portfolio/posts.json', 'utf8'))

async function write(route, html) {
  const directory = join('dist', route)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'index.html'), html)
}

for (const slug of ['darize', 'rossmann', 'falck', 'life-calendar', 'mydarize', 'time-reporting', 'falk']) await write(`projects/${slug}`, site)
for (const post of posts) await write(`blog/${post.slug}`, site)
await writeFile('dist/404.html', site)

const base = process.env.VITE_BASE_PATH || '/'
const redirect = (target) => `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${target}"><title>Redirecting…</title><a href="${target}">Continue</a>\n`

// Links shared before the portfolio replaced the room's project and CV boards.
const moved = {
  projects: '#projects',
  'projects/zone': '#projects',
  cv: '',
  testimonials: 'interactive/testimonials/',
  'interactive/projects': '#projects',
  'interactive/projects/zone': '#projects',
  'interactive/cv': '',
}
for (const slug of ['falk', 'mydarize', 'rossmann', 'time-reporting']) moved[`interactive/projects/${slug}`] = `projects/${slug}/`
for (const [route, target] of Object.entries(moved)) await write(route, redirect(`${base}${target}`))

await write('interactive/testimonials', room)
