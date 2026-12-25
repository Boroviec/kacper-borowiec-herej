import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import cv from '../cv/cv.json'
import { HASH_PATH, PDF_PATH, hashOf, renderCv } from './build-cv.mjs'

describe('CV PDF', () => {
  it('was rebuilt after the last CV change (run `npm run cv`)', () => {
    expect(readFileSync(HASH_PATH, 'utf8').trim()).toBe(hashOf(renderCv(cv)))
    expect(readFileSync(PDF_PATH).subarray(0, 5).toString()).toBe('%PDF-')
  })

  it('escapes text and includes every job', () => {
    const html = renderCv({ ...cv, summary: '<b>&' })
    expect(html).toContain('<p>&lt;b&gt;&amp;</p>')
    for (const job of cv.jobs) expect(html).toContain(`<h3>${job.company}</h3>`)
  })
})
