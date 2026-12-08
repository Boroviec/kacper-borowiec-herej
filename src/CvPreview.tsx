import cvPdf from './assets/kacper-borowiec-herej-cv.pdf'
import cvMockup from './assets/cv-mockup.png'

export function CvDownload() {
  return <a className="cv-download" href={cvPdf} download="Kacper-Borowiec-Herej-CV.pdf">Download PDF <span aria-hidden="true">↓</span></a>
}

export function CvSheet() {
  return <img className="cv-sheet" src={cvMockup} width="1588" height="2246" alt="" />
}

export function CvPreview() {
  return (
    <a className="cv-preview" href={cvPdf} target="_blank" rel="noreferrer" aria-label="Open Kacper Borowiec-Herej’s CV PDF in a new tab">
      <CvSheet />
    </a>
  )
}
