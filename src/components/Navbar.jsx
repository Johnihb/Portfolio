import dayjs from 'dayjs'


import { navIcons, navLinks } from '#constants/index.js'
import useWindowStore from '#store/window'
import { useEffect, useState } from 'react'
const Navbar = () => {
  const { openWindow, windows } = useWindowStore()
  const [now, setNow] = useState(() => dayjs())

  useEffect(() => {
    const id = window.setInterval(() => setNow(dayjs()), 30000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <nav>
      <div>
        <img src="/images/logo.svg" alt="" aria-hidden="true" />
        <p className='font-semibold'>Amrit's Portfolio</p>

        <ul>
          {navLinks.map(({ id, name, type }) => {
            const isActive = Boolean(windows[type]?.isOpen)
            return (
              <li key={id}>
                <button
                  type="button"
                  className={isActive ? 'is-active' : undefined}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => openWindow(type)}
                >{name}</button>
              </li>
            )
          })}
        </ul>
      </div>


      {/* Right side div */}
      <div>
        <ul>
          {navIcons.map(({ id, img }) => (
            <li key={id}>
              <img src={img} className='opacity-70 cursor-default' alt="" aria-hidden="true" />
            </li>
          ))}
        </ul>

        <time>{now.format('ddd MMM D h:mm A')} </time>
      </div>
    </nav>
  )
}

export default Navbar
