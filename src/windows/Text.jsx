import { WindowControls } from '#components'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import React, { useEffect, useRef } from 'react'

const Text = () => {
  const { windows } = useWindowStore()
  const data = windows.txtfile?.data
  const docRef = useRef(null)

  useEffect(() => {
    if (docRef.current) docRef.current.scrollTop = 0
  }, [data?.id, data?.name])

  if (!data) return null

  const title = data.title || data.subtitle || data.name?.replace(/\.txt$/i, '') || ''
  const subtitle = data.title ? data.subtitle : null
  const stackItems = data.stack ? data.stack.split(' · ').map(item => item.trim()).filter(Boolean) : []

  return (
    <>
      <div className="" id='window-header'>
        <WindowControls target={'txtfile'} />
        <h2>{data.name}</h2>
      </div>

      <article className="text-doc" ref={docRef}>
        <div className="text-doc-inner">
        {data.image &&
          <img src={data.image} alt={data.imageAlt || data.imageDescription || data.name || ''} className="text-doc-hero" />
        }
        <h3 className="text-doc-title">{title}</h3>
        {subtitle && <p className="text-doc-subtitle">{subtitle}</p>}
        {data.stack && (
          <div className="text-doc-stack">
            <span>Tech Stack</span>
            <div className="text-doc-chips">
              {stackItems.map((item) => (
                <span key={item} className="text-doc-chip">{item}</span>
              ))}
            </div>
          </div>
        )}
        {data.description && (
          <div className="text-doc-body">
            {data.description.map((para, index) => (
              <p key={index}>{para}</p>
            ))}
            {data.sections?.map((section) => (
              <section key={section.heading} className="text-doc-section">
                <h4 className="text-doc-section-title">{section.heading}</h4>
                {section.paragraphs?.map((para, index) => (
                  <p key={index} className="mb-2">{para}</p>
                ))}
                {section.bullets && (
                  <ul className="text-doc-list">
                    {section.bullets.map((bullet, index) => (
                      <li key={index}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}
        </div>
      </article>
    </>
  )
}

const TextWindow = WindowWrapper(Text, 'txtfile')

export default TextWindow
