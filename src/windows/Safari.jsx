import { WindowControls } from '#components'
import { blogPosts } from '#constants'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import { Check, MoveRight, Search, Share, X } from 'lucide-react'
import { useRef, useState } from 'react'

const Safari = () => {
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState(false)
  const inputRef = useRef(null)
  const copiedTimerRef = useRef(null)
  const focusWindow = useWindowStore(state => state.focusWindow)

  const handleSearch = event => {
    event.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return

    const isUrl = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(?::\d+)?(?:[/?#].*)?$/i.test(trimmed) && !/\s/.test(trimmed)
    const url = isUrl
      ? (/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)
      : `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`

    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleBarClick = () => {
    focusWindow('safari')
    inputRef.current?.focus()
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
    } catch {
      // Clipboard can be unavailable in some contexts; the copied state still confirms the attempt UI.
    }
    setCopied(true)
    if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current)
    copiedTimerRef.current = window.setTimeout(() => setCopied(false), 1800)
  }

  const handleClear = () => {
    setQuery('')
    inputRef.current?.focus()
  }

  return (
    <>
      <div id="window-header">
        <WindowControls target='safari' />

        <div className="flex-1 flex-center gap-3">
          <form
            className="search"
            onSubmit={handleSearch}
            onClick={handleBarClick}
            onPointerDown={event => event.stopPropagation()}
            onMouseDown={event => event.stopPropagation()}
            data-clickable="true"
          >
            <Search className='size-4 shrink-0' aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              name="q"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search the web"
              className="flex-1"
              aria-label="Search the web"
              autoComplete="off"
              spellCheck="false"
            />
            {query && (
              <>
                <button
                  type="button"
                  aria-label="Clear search"
                  className="cursor-pointer transition-colors p-1"
                  onClick={handleClear}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="submit"
                  aria-label="Search"
                  className="cursor-pointer transition-colors p-1"
                >
                  <MoveRight className="size-4" aria-hidden="true" />
                </button>
              </>
            )}
          </form>
        </div>


        <div className="flex items-center">
          <button
            type="button"
            className="icon"
            aria-label={copied ? 'Link copied' : 'Copy link'}
            onClick={handleCopyLink}
          >
            {copied ? <Check aria-hidden="true" /> : <Share aria-hidden="true" />}
          </button>
        </div>
      </div>


      <div className="blog">
        <h2>My Thoughts</h2>

        <div className="blog-posts">{ 
          blogPosts.length > 0 ?
          blogPosts.map(({ id, image, title, date, link }) => (
            <article key={id} className="blog-post">
              <div className="col-span-2">
                <img src={image} alt={title} />
              </div>


              <div className="content">
                <p>{date}</p>
                <h3>{title}</h3>
                <a href={link} target='_blank' rel='noopener noreferrer'>
                  Check Out the full post <MoveRight aria-hidden="true" />
                </a>
              </div>
            </article>
          ))
        :
        <div className="safari-draft">
          <p className="eyebrow">Writing</p>
          <p className="safari-draft-title">Deep thoughts, still loading.</p>
          <p className="safari-draft-text">This is where I&apos;ll drop thoughts on code, life, and why my CSS works on localhost but not in production: tutorials nobody asked for, and a JavaScript rant included.</p>
          <span className="safari-draft-chip">47 drafts in progress</span>
          <a className="safari-draft-link" href="https://github.com/Johnihb" target="_blank" rel="noopener noreferrer">
            Follow along on GitHub <MoveRight className="size-4" aria-hidden="true" />
          </a>
        </div>
        }</div>
      </div>
    </>
  )
}

const SafariWindow = WindowWrapper(Safari, 'safari')


export default SafariWindow
