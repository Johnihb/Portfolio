import { dockApps } from '#constants'
import { useGSAP } from '@gsap/react'
import React, { Fragment, useRef } from 'react'
import { Tooltip } from 'react-tooltip'
import gsap from 'gsap'
import useWindowStore from '#store/window'



const Dock = () => {
  const { openWindow, closeWindow, restoreWindow, windows } = useWindowStore()


  const dockRef = useRef(null)
  const toggleApp = (app) => {
    if (!app.canOpen) return

    const window = windows[app.id]

    if (window?.isMinimized) {
      restoreWindow(app.id)
    } else if (window?.isOpen) {
      closeWindow(app.id)
    } else {
      openWindow(app.id)
    }

  }

  useGSAP(() => {
    const dock = dockRef.current

    if (!dock || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => { }
    const icons = dock.querySelectorAll('.dock-icon')
    let rafId = null
    let pendingMouseX = null

    const animateIcons = (mouse) => {
      const { left } = dock.getBoundingClientRect()

      icons.forEach((icon) => {
        const { left: iconLeft, width } = icon.getBoundingClientRect()
        const center = iconLeft - left + width / 2
        const distance = Math.abs(mouse - center)

        const intensity = Math.exp(-(distance ** 2) / 9000)
        gsap.to(icon, {
          scale: 1 + intensity * 0.25,
          y: -15 * intensity,
          duration: 0.25,
          ease: 'power1.out'
        })
      })
    }

    const handleMouseMove = (e) => {
      pendingMouseX = e.clientX
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        if (pendingMouseX === null) return
        const { left } = dock.getBoundingClientRect()
        animateIcons(pendingMouseX - left)
      })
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
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      dock.removeEventListener('mousemove', handleMouseMove)
      dock.removeEventListener('mouseleave', resetIcons)
    }

  }, [])

  return (
    <section id='dock'>
      <div ref={dockRef} className="dock-container">
        {
          dockApps.map(({ id, name, icon, canOpen }) => (
            <Fragment key={id ?? name}>
              {!canOpen && <span className="dock-separator" aria-hidden="true" />}
              <div className="relative flex justify-center">
                <button type='button' className='dock-icon' data-window={id}
                  aria-label={windows[id]?.isMinimized ? `${name} (minimized)` : name}
                  data-tooltip-id='dock-tooltip'
                  data-tooltip-content={name}
                  data-tooltip-delay-show={150}
                  aria-disabled={!canOpen}
                  onClick={() => toggleApp({ id, canOpen })}
                >
                  <img src={`/images/${icon}`} alt="" className={canOpen ? '' : 'opacity-60'} />
                </button>
                {Boolean(canOpen && windows[id]?.isOpen) && <span className="dock-running-dot" aria-hidden="true" />}
              </div>
            </Fragment>
          ))
        }
        <Tooltip id='dock-tooltip' place='top' className='tooltip' events={['hover', 'focus']} />
      </div>
    </section>
  )
}

export default Dock
