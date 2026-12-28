import { WindowControls } from '#components'
import { socials } from '#constants'
import WindowWrapper from '#hoc/WindowWrapper'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import React, { useRef, useState } from 'react'

const PRIMARY_EMAIL = 'keshwor12@gmail.com'
const SECONDARY_EMAIL = 'amritxtha072@gmail.com'

const handleFromLink = (link) => {
  try {
    const segments = new URL(link).pathname.split('/').filter(Boolean)
    const handle = segments[segments.length - 1]
    return handle ? `@${handle}` : ''
  } catch {
    return ''
  }
}

const Contact = () => {
  const [copied, setCopied] = useState(false)
  const copiedTimerRef = useRef(null)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PRIMARY_EMAIL)
    } catch {
      // Clipboard can be unavailable in some contexts.
    }
    setCopied(true)
    if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current)
    copiedTimerRef.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <>
      <div className="" id='window-header'>
        <WindowControls target='contact' />
        <h2>Contact Me</h2>
      </div>

      <div className="contact-body">
        <div className="contact-head">
          <img src="/images/amrit-2.jpg" alt="Amrit portrait" className='contact-avatar' />
          <div>
            <h3>Amrit</h3>
            <p className="contact-role">Web developer</p>
          </div>
        </div>

        <p className="contact-availability">Got an idea? A bug to squash? Or just want to chat about tech? I&apos;m in.</p>

        <div className="contact-email-row">
          <a className="contact-email-primary" href={`mailto:${PRIMARY_EMAIL}`}>{PRIMARY_EMAIL}</a>
          <button type="button" className="contact-copy" aria-label="Copy email address" onClick={handleCopyEmail}>
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <p className="contact-email-secondary">
          <a href={`mailto:${SECONDARY_EMAIL}`}>{SECONDARY_EMAIL}</a>
        </p>

        <ul>
          {
            socials.map(({ id, link, icon, text }) => (
              <li key={id}>
                <a href={link} target='_blank' rel='noopener noreferrer' title={text} aria-label={`${text} ${handleFromLink(link)}`}>
                  <img src={icon} alt="" />
                  <span className="contact-tile-text">
                    <span className="contact-tile-label">{text}</span>
                    <span className="contact-tile-handle">{handleFromLink(link)}</span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))
          }
        </ul>
      </div>
    </>
  )
}

const ContactWindow = WindowWrapper(Contact, 'contact')





export default ContactWindow
