import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const html = await readFile('dist/index.html', 'utf8')
for (const route of [
  'projects',
  'projects/falk',
  'projects/mydarize',
  'projects/rossmann',
  'projects/zone',
  'projects/time-reporting',
  'testimonials',
  'cv',
]) {
  const directory = join('dist', route)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'index.html'), html)
}
