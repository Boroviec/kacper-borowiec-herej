import cv from '../../cv/cv.json'

// Titles, dates and bullets come from the master CV, so the site cannot drift from it.
export function job(company: string) {
  const found = cv.jobs.find((item) => item.company === company)
  if (!found) throw new Error(`No job at ${company} in cv/cv.json`)
  return found
}
