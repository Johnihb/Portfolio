import React, { useLayoutEffect, useRef } from 'react'
import useWindowStore from '#store/window'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
const WindowWrapper = (Component, windowKey) => {
  const Wrapped = (props) => {
    const { focusWindow, windows } = useWindowStore()
    const { isOpen, zIndex, isMaximized } = windows[windowKey]
    const topZIndex = Math.max(0, ...Object.values(windows).filter(win => win.isOpen).map(win => win.zIndex))
    const isFocused = isOpen && zIndex === topZIndex

    const ref = useRef(null)

    // ponytail: useLayoutEffect (not useGSAP, whose cleanup is deferred) so Draggable is actually killed on maximize
    useLayoutEffect(() => {
      const el = ref.current
      if (!el || !isOpen || isMaximized) return

      const [instance] = Draggable.create(el, {
        trigger: el.querySelector('#window-header') || el,
        dragClickables: false,
        zIndexBoost: false,
        clickableTest: target => !!target.closest?.('button, a, input, textarea, select, [role="button"], [data-clickable="true"]'),
      })

      return () => instance.kill()
    }, [isOpen, isMaximized])


    useLayoutEffect(() => {
      const el = ref.current
      if (!el) return
      el.style.display = isOpen ? 'block' : 'none';

      if (!isOpen) return

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(el, { clearProps: 'transform,opacity' })
        return
      }

      gsap.fromTo(el, {
        scale: 0.7,
        opacity: 0
      },
        {
          scale: 1,
          opacity: 1,
          duration: 0.3,
          ease: 'power3.out'
        }
      )

    }, [isOpen])

    return <section id={windowKey} ref={ref} style={{ zIndex }} data-focused={isFocused} className={`window-shell absolute ${isMaximized ? 'maximized' : ''}`} onPointerDownCapture={() => focusWindow(windowKey)}>
      <Component {...props} />
    </section>
  }


  Wrapped.displayName = `WindowWrapper(${Component.displayName || Component.name || 'Component'})`
  return Wrapped
}

export default WindowWrapper