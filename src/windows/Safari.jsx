import { WindowControls } from '#components'
import { blogPosts } from '#constants'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import { MoveRight, ChevronLeft, ChevronRight, Copy, PanelLeft, Plus, Search, Share, ShieldHalf } from 'lucide-react'
import { useRef, useState } from 'react'

const Safari = () => {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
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

  return (
    <>
      <div id="window-header">
        <WindowControls target='safari' />

        <PanelLeft className='ml-10 icon' aria-hidden="true" />

        <div className="flex items-center gap-1 ml-5">
          <ChevronLeft className='icon' aria-hidden="true" />
          <ChevronRight className='icon' aria-hidden="true" />
        </div>

        <div className="flex-1 flex-center gap-3">
          <ShieldHalf className='icon' aria-hidden="true" />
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
            <button
              type="submit"
              aria-label="Search"
              className="cursor-pointer transition-colors p-1"
            >
              <MoveRight className="size-4" />
            </button>
          </form>
        </div>


        <div className="flex items-center gap-5 ">
          <Share className='icon' aria-hidden="true" />
          <Plus className='icon' aria-hidden="true" />
          <Copy className='icon' aria-hidden="true" />
        </div>
      </div>


      <div className="blog">
        <h2 className="text-2xl mb-3">My Thoughts</h2>

        <div className="space-y-8">{
          blogPosts.length > 0 ?
          blogPosts.map(({ id, image, title, date, link }) => (
            <div key={id} className="blog-post">
              <div className="col-span-2">
                <img src={image} alt={title} />
              </div>


              <div className="content">
                <p>{date}</p>
                <h3>{title}</h3>
                <a href={link} target='_blank' rel='noopener noreferrer'>
                  Check Out the full post <MoveRight className='icon-hover' aria-hidden="true" />
                </a>
              </div>
            </div>
          ))
        :
        <p className='mt-0 leading-9'>
          
        This is where I'll drop deep thoughts about code, life, and why my CSS works on localhost but not in production.,
          <br />
        Coming soon: tutorials I wish existed when I started, hot takes nobody asked for, and probably a rant about JavaScript.,
        <br />
Currently in 'draft mode'—aka I have 47 half-written posts and zero published ones. Stay tuned though, I promise the wait will be worth it... probably. 😅
        </p>
        }</div>
      </div>
    </>
  )
}

const SafariWindow = WindowWrapper(Safari, 'safari')



export default SafariWindow
