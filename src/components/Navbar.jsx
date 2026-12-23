import dayjs from 'dayjs'


import { navIcons, navLinks } from '#constants/index.js'
import useWindowStore from '#store/window'
const Navbar = () => {
  const { openWindow } = useWindowStore()

  return (
    <nav>
      <div>
        <img src="/images/logo.svg" alt="" aria-hidden="true" />
        <p className='fofnt-bold'>Amrit's Portfolio</p>

        <ul>
          {navLinks.map(({ id, name, type }) => (
            <li key={id}>
              <button type="button" onClick={() => openWindow(type)}>{name}</button>
            </li>
          ))}
        </ul>
      </div>


      {/* Right side div */}
      <div>
        <ul>
          {navIcons.map(({ id, img }) => (
            <li key={id}>
              <img src={img} className='icon-hover' alt="" aria-hidden="true" />
            </li>
          ))}
        </ul>

        <time>{dayjs().format('ddd MMM D h:mm A')} </time>
      </div>
    </nav>
  )
}

export default Navbar