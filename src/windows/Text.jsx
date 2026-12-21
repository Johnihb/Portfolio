import { WindowControls } from '#components'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import React from 'react'

const Text = () => {
  const { windows } = useWindowStore()
  const data = windows.txtfile?.data

  if (!data) return null

  const title = data.title || data.subtitle || data.name?.replace(/\.txt$/i, '') || ''
  const subtitle = data.title ? data.subtitle : null

  return (
    <>
      <div className="" id='window-header'>
        <WindowControls target={'txtfile'} />
        <h2>{data.name}</h2>
      </div>

      <article className="text-doc">
        {data.image &&
          <img src={data.image} alt={data.imageAlt || data.imageDescription || data.name || ''} className="mb-4 h-70 rounded-2xl" />
        }
        <h3 className="text-doc-title">{title}</h3>
        {subtitle && <p className="text-doc-subtitle">{subtitle}</p>}
        {data.stack && (
          <div className="text-doc-stack">
            <span>Tech Stack</span>
            {data.stack}
          </div>
        )}
        {data.description && (
          <div className="text-doc-body">
            {data.description.map((para, index) => (
              <p key={index}>{para}</p>
            ))}
            {data.sections?.map((section) => (
              <section key={section.heading}>
                <h4 className="text-doc-section-title">{section.heading}</h4>
                {section.paragraphs?.map((para, index) => (
                  <p key={index} className="mb-2 text-justify">{para}</p>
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
      </article>
    </>
  )
}

const TextWindow = WindowWrapper(Text, 'txtfile')

export default TextWindow