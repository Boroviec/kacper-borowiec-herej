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

for (const slug of ['darize', 'rossmann', 'falck', 'mydarize', 'time-reporting', 'falk']) await write(`projects/${slug}`, site)
for (const post of posts) await write(`blog/${post.slug}`, site)
await writeFile('dist/404.html', site)

// Links shared before the room moved to /interactive/.
const base = process.env.VITE_BASE_PATH || '/'
for (const route of ['projects', 'projects/zone', 'testimonials', 'cv']) {
  const target = `${base}interactive/${route}/`
  await write(route, `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${target}"><title>Redirecting…</title><a href="${target}">Continue to the interactive portfolio</a>\n`)
}

for (const route of [
  'projects',
  'projects/falk',
  'projects/mydarize',
  'projects/rossmann',
  'projects/zone',
  'projects/time-reporting',
  'testimonials',
  'cv',
]) await write(`interactive/${route}`, room)
