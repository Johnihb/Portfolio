import { WindowControls } from '#components'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import { Download } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';


pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const RESUME_SRC = '/files/resume.pdf'
// ponytail: cap at the PDF's ~100% print width (596pt ≈ 795px) so maximize never rasterizes a multi-megapixel page
const MAX_PAGE_WIDTH = 800

const Resume = () => {
  const wellRef = useRef(null)
  const [wellWidth, setWellWidth] = useState(0)
  const isVisible = useWindowStore(state => state.windows.resume.isOpen && !state.windows.resume.isMinimized)

  // Width is only measured while visible and kept after close, so the PDF mounts on first open, never loads at startup,
  // and reopens instantly without re-rendering.
  useEffect(() => {
    if (!isVisible) return
    const well = wellRef.current
    if (!well) return
    const shell = well.closest('.window-shell')

    let raf = 0
    let timer = 0

    const layoutAnimating = () => Boolean(shell?.getAnimations?.().some(
      (anim) => anim.transitionProperty && /^(width|height|left|top|right|bottom)$/.test(anim.transitionProperty)
    ))

    const commit = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (layoutAnimating()) return
        const width = well.clientWidth
        if (width > 0) setWellWidth((prev) => (prev === width ? prev : width))
      })
    }

    // ponytail: coalesce live window resizes; maximize/restore settles once via transitionend
    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(commit, 150)
    }

    commit()
    const observer = new ResizeObserver(schedule)
    observer.observe(well)
    shell?.addEventListener('transitionend', commit)
    shell?.addEventListener('transitioncancel', commit)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      observer.disconnect()
      shell?.removeEventListener('transitionend', commit)
      shell?.removeEventListener('transitioncancel', commit)
    }
  }, [isVisible])

  const pageWidth = wellWidth ? Math.max(280, Math.min(wellWidth - 32, MAX_PAGE_WIDTH)) : 0

  return (
    <>
      <div className="" id='window-header'>
        <WindowControls target={'resume'} />
        <h2>Resume.pdf</h2>

        <a href={RESUME_SRC} download className='resume-download' title='Download resume' aria-label='Download resume'>
          <Download className='size-4' aria-hidden="true" />
          Download
        </a>
      </div>

      <div className="resume-well" ref={wellRef}>
        <p className="sr-only">Resume: single page</p>
        <div className="min-h-full flex items-start justify-center p-4">
          {pageWidth > 0 ? (
            <div className="resume-page-frame">
              <Document
                file={RESUME_SRC}
                loading={<div className="resume-skeleton" style={{ width: pageWidth }} aria-hidden="true">Loading resume…</div>}
                error={<div className="resume-error" role="alert"><p>Sorry, the resume could not be loaded here.</p><a href={RESUME_SRC} download>Download the PDF instead</a></div>}
              >
                <Page pageNumber={1} width={pageWidth} renderTextLayer renderAnnotationLayer />
              </Document>
            </div>
          ) : isVisible ? (
            <div className="resume-skeleton" aria-hidden="true">Loading resume…</div>
          ) : null}
        </div>
      </div>
    </>
  )
}


const ResumeWindow = WindowWrapper(Resume, 'resume')


export default ResumeWindow
