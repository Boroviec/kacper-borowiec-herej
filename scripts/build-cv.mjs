// Renders cv/cv.json to the downloadable PDF with a local Chrome: `npm run cv`.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const PDF_PATH = 'src/assets/kacper-borowiec-herej-cv.pdf'
export const HASH_PATH = 'cv/pdf-source.sha256'

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const display = (url) => escape(url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))
const link = (url) => `<a href="${escape(url)}">${display(url)}</a>`
const entry = (heading, meta, bullets) =>
  `<section class=job><h3>${escape(heading)}</h3><div class=role>${escape(meta)}</div><ul>${bullets.map((item) => `<li>${escape(item)}</li>`).join('')}</ul></section>`

const css = `
@page{size:A4;margin:13mm 17mm}*{box-sizing:border-box}body{font:9.9pt/1.36 Lato,"Helvetica Neue",Arial,sans-serif;color:#1c1c1c;margin:0}
h1{font-size:25pt;line-height:1.1;margin:0}.t{font-size:13pt;font-weight:700;text-transform:uppercase;margin:3pt 0}p{margin:0 0 3pt}
h2{font-size:11pt;text-transform:uppercase;border-bottom:1.2pt solid #222;padding-bottom:3pt;margin:13pt 0 6pt;break-after:avoid}
h3{font-size:11pt;margin:8pt 0 0}.role{margin-bottom:2pt}.job{break-inside:avoid}ul{margin:0;padding-left:12pt}li{margin-bottom:1.5pt}a{color:inherit;text-decoration:none}`

export function renderCv(cv) {
  return `<!doctype html><html lang=en><meta charset=utf-8><title>${escape(cv.name)} – ${escape(cv.title)}</title><style>${css}</style>
<h1>${escape(cv.name)}</h1><div class=t>${escape(cv.title)}</div><p>${escape(cv.tagline)}</p>
<p>${escape(cv.location)} · ${escape(cv.email)}<br>${link(cv.linkedin)} · Portfolio: ${link(cv.website)}</p>
<h2>Summary</h2><p>${escape(cv.summary)}</p>
<h2>Professional experience</h2>${cv.jobs.map((job) => entry(job.company, `${job.role} · ${job.dates}`, job.bullets)).join('')}
<h2>Selected independent project${cv.projects.length === 1 ? '' : 's'}</h2>${cv.projects.map((project) => entry(project.name, `${project.description} · ${project.website}`, project.bullets)).join('')}
<h2>Skills</h2>${cv.skills.map((skill) => `<p><b>${escape(skill.name)}:</b> ${escape(skill.items)}</p>`).join('')}
<h2>Education, certification and languages</h2>${cv.education.map((line) => `<p>${escape(line)}</p>`).join('')}</html>`
}

export const hashOf = (html) => createHash('sha256').update(html).digest('hex')

async function main() {
  const html = renderCv(JSON.parse(await readFile('cv/cv.json', 'utf8')))
  const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  const directory = await mkdtemp(join(tmpdir(), 'cv-'))
  try {
    const source = join(directory, 'cv.html')
    await writeFile(source, html)
    execFileSync(chrome, ['--headless', '--disable-gpu', `--user-data-dir=${join(directory, 'profile')}`, '--no-pdf-header-footer', `--print-to-pdf=${resolve(PDF_PATH)}`, pathToFileURL(source).href], { stdio: 'ignore', timeout: 60_000 })
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
  await writeFile(HASH_PATH, `${hashOf(html)}\n`)
  console.log(`Wrote ${PDF_PATH}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
