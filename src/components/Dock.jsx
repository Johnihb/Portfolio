import { dockApps } from '#constants'
import { useGSAP } from '@gsap/react'
import React, { useRef } from 'react'
import { Tooltip } from 'react-tooltip'
import gsap from 'gsap'
import useWindowStore from '#store/window'



const Dock = () => {
  const { openWindow, closeWindow, windows } = useWindowStore()


  const dockRef = useRef(null)
  const toggleApp = (app) => {
    if (!app.canOpen) return

    const window = windows[app.id]

    if (window?.isOpen) {
      closeWindow(app.id)
    } else {
      openWindow(app.id)
    }

  }

  useGSAP(() => {
    const dock = dockRef.current

    if (!dock || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => { }
    const icons = dock.querySelectorAll('.dock-icon')
    const animateIcons = (mouse) => {
      const { left } = dock.getBoundingClientRect()

      icons.forEach((icon) => {
        const { left: iconLeft, width } = icon.getBoundingClientRect()
        const center = iconLeft - left + width / 2
        const distance = Math.abs(mouse - center)

        const intensity = Math.exp(-(distance ** 2.5) / 3000)
        gsap.to(icon, {
          scale: 1 + intensity * 0.25,
          y: -15 * intensity,
          duration: 0.25,
          ease: 'power1.out'
        })
      })
    }

    const handleMouseMove = (e) => {
      const { left } = dock.getBoundingClientRect()

      animateIcons(e.clientX - left)

    }


    const resetIcons = () => {
      icons.forEach((icon) => {
        gsap.to(icon, {
          scale: 1,
          y: 0,
          duration: 0.25,
          ease: 'power1.out'
        })
      })
    }


    dock.addEventListener('mousemove', handleMouseMove)
    dock.addEventListener('mouseleave', resetIcons)

    return () => {
      dock.removeEventListener('mousemove', handleMouseMove)
      dock.removeEventListener('mouseleave', resetIcons)
    }

  }, [])

  return (
    <section id='dock'>
      <div ref={dockRef} className="dock-container">
        {
          dockApps.map(({ id, name, icon, canOpen }) => (
            <div className="relative flex justify-center" key={id ?? name}>
              <button type='button' className='dock-icon'
                aria-label={name}
                data-tooltip={name}
                data-tooltip-id='dock-tooltip'
                data-tooltip-content={name}
                data-tooltip-delay-show={150}
                aria-disabled={!canOpen}
                onClick={() => toggleApp({ id, canOpen })}
              >
                <img src={`/images/${icon}`} alt="" loading='lazy' className={canOpen ? '' : 'opacity-60'} />
              </button>
            </div>
          ))
        }
        <Tooltip id='dock-tooltip' place='top' className='tooltip' events={['hover', 'focus']} />
      </div>
    </section>
  )
}

export default Dock