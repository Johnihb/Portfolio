import React, { useLayoutEffect, useRef } from 'react'
import useWindowStore from '#store/window'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'

// Genie collapse: delta from the window's current rect into its Dock icon (fallback: bottom-center)
const genieDelta = (el, windowKey) => {
  const r = el.getBoundingClientRect()
  const icon = document.querySelector(`#dock [data-window="${windowKey}"]`)?.getBoundingClientRect()
  const hasDock = icon && icon.width > 0
  const cx = hasDock ? icon.left + icon.width / 2 : window.innerWidth / 2
  const cy = hasDock ? icon.top + icon.height / 2 : window.innerHeight
  const dx = cx - (r.left + r.width / 2)
  return {
    dx,
    dy: cy - (r.top + r.height / 2),
    // Collapse toward the bottom point above the icon, so the top lags, the cheap funnel cue
    originX: gsap.utils.clamp(8, 92, 50 + (dx / Math.max(r.width, 1)) * 100),
    scaleX: Math.max((hasDock ? icon.width : 56) / Math.max(r.width, 1), 0.06),
    scaleY: Math.max((hasDock ? icon.height : 40) / Math.max(r.height, 1), 0.07),
    skewY: gsap.utils.clamp(-7, 7, dx * 0.012),
  }
}
const genieVars = (el, windowKey, home) => {
  const d = genieDelta(el, windowKey)
  return { x: home.x + d.dx, y: home.y + d.dy, scaleX: d.scaleX, scaleY: d.scaleY, skewY: d.skewY, transformOrigin: `${d.originX}% 100%` }
}

const WindowWrapper = (Component, windowKey) => {
  const Wrapped = (props) => {
    const { focusWindow, toggleMaximize, windows } = useWindowStore()
    const { isOpen, zIndex, isMaximized, isMinimized } = windows[windowKey]
    const topZIndex = Math.max(0, ...Object.values(windows).filter(win => win.isOpen && !win.isMinimized).map(win => win.zIndex))
    const isFocused = isOpen && !isMinimized && zIndex === topZIndex

    const ref = useRef(null)
    const wasMinimized = useRef(false)
    const dragPos = useRef({ x: 0, y: 0 })
    const settled = useRef(true)

    // ponytail: useLayoutEffect (not useGSAP, whose cleanup is deferred) so Draggable is actually killed on maximize
    useLayoutEffect(() => {
      const el = ref.current
      if (!el || !isOpen || isMaximized || isMinimized) return

      const clampDrag = (instance) => {
        const rect = el.getBoundingClientRect()
        let dx = 0
        let dy = 0
        const minTop = -8
        const maxTop = window.innerHeight - 56
        const minLeft = -(rect.width - 160)
        const maxLeft = window.innerWidth - 160
        if (rect.top < minTop) dy = minTop - rect.top
        else if (rect.top > maxTop) dy = maxTop - rect.top
        if (rect.left < minLeft) dx = minLeft - rect.left
        else if (rect.left > maxLeft) dx = maxLeft - rect.left
        if (dx || dy) {
          instance.x += dx
          instance.y += dy
          gsap.set(el, { x: instance.x, y: instance.y })
        }
      }

      const [instance] = Draggable.create(el, {
        trigger: el.querySelector('#window-header') || el,
        dragClickables: false,
        zIndexBoost: false,
        clickableTest: target => !!target.closest?.('button, a, input, textarea, select, [role="button"], [data-clickable="true"]'),
        onDrag: function () { clampDrag(this) },
        onDragEnd: function () { clampDrag(this) },
      })

      return () => instance.kill()
    }, [isOpen, isMaximized, isMinimized])


    useLayoutEffect(() => {
      const el = ref.current
      if (!el) return
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      let tween = null
      const cleanup = () => tween?.kill()

      if (!isOpen) {
        el.style.display = 'none'
        el.style.pointerEvents = 'auto'
        el.inert = false
        settled.current = true
        wasMinimized.current = false
        return cleanup
      }

      if (isMinimized) {
        wasMinimized.current = true
        if (el.style.display === 'none') return cleanup
        el.inert = true
        // Capture drag offset before any branch, but never mid-tween (re-minimize during genie-in keeps the original home)
        if (settled.current) {
          dragPos.current = { x: Number(gsap.getProperty(el, 'x')) || 0, y: Number(gsap.getProperty(el, 'y')) || 0 }
        }
        if (reduced) {
          el.style.display = 'none'
          return cleanup
        }
        // Genie out: funnel into the Dock icon. Opacity holds until the final sliver. Distortion, not fading, sells it.
        settled.current = false
        const home = dragPos.current
        const d = genieDelta(el, windowKey)
        const end = { x: home.x + d.dx, y: home.y + d.dy, scaleX: d.scaleX, scaleY: d.scaleY, skewY: d.skewY, transformOrigin: `${d.originX}% 100%` }
        el.style.pointerEvents = 'none'
        tween = gsap.to(el, {
          keyframes: [
            { x: home.x + d.dx * 0.4, y: home.y + d.dy * 0.35, scaleX: Math.max(d.scaleX * 4, 0.3), scaleY: 0.5, skewY: d.skewY, transformOrigin: end.transformOrigin, duration: 0.18, ease: 'power2.in' },
            { ...end, opacity: 0, duration: 0.3, ease: 'power2.in' },
          ],
          overwrite: 'auto',
          onComplete: () => {
            settled.current = true
            gsap.set(el, { display: 'none', clearProps: 'transform,opacity' })
          },
        })
        return cleanup
      }

      el.style.display = 'flex'

      if (wasMinimized.current) {
        wasMinimized.current = false
        el.inert = false
        const home = dragPos.current
        if (reduced) {
          el.style.pointerEvents = 'auto'
          gsap.set(el, { x: home.x, y: home.y, scaleX: 1, scaleY: 1, skewY: 0, opacity: 1, transformOrigin: '50% 50%' })
          return cleanup
        }
        // Genie in: measure from the home position, collapse toward the Dock, eject back home.
        // pointerEvents stay off until the tween lands so a header grab can't fight it.
        settled.current = false
        gsap.set(el, { x: home.x, y: home.y, scaleX: 1, scaleY: 1, skewY: 0 })
        el.style.pointerEvents = 'none'
        gsap.set(el, { ...genieVars(el, windowKey, home), opacity: 0 })
        tween = gsap.to(el, {
          x: home.x,
          y: home.y,
          scaleX: 1,
          scaleY: 1,
          skewY: 0,
          opacity: 1,
          duration: 0.5,
          ease: 'power3.out',
          overwrite: 'auto',
          onComplete: () => {
            settled.current = true
            el.style.pointerEvents = 'auto'
            gsap.set(el, { transformOrigin: '50% 50%' })
          },
        })
        return cleanup
      }

      // Normal open: recover home position, reset any stale pointer/inert/origin state.
      el.style.pointerEvents = 'auto'
      el.inert = false
      gsap.set(el, { x: 0, y: 0, transformOrigin: '50% 50%' })

      if (reduced) {
        gsap.set(el, { clearProps: 'transform,opacity' })
        return cleanup
      }

      tween = gsap.fromTo(el, {
        scale: 0.97,
        opacity: 0,
        y: 8
      },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 0.25,
          ease: 'power3.out'
        }
      )
      return cleanup

    }, [isOpen, isMinimized])

    const handleDoubleClick = (event) => {
      if (!event.target.closest?.('#window-header')) return
      if (event.target.closest?.('button, a, input, textarea, select, [role="button"]')) return
      toggleMaximize(windowKey)
    }

    return <section id={windowKey} ref={ref} style={{ zIndex }} data-focused={isFocused} className={`window-shell absolute ${isMaximized ? 'maximized' : ''}`} onPointerDownCapture={() => focusWindow(windowKey)} onFocusCapture={() => focusWindow(windowKey)} onDoubleClick={handleDoubleClick}>
      <Component {...props} />
    </section>
  }


  Wrapped.displayName = `WindowWrapper(${Component.displayName || Component.name || 'Component'})`
  return Wrapped
}

export default WindowWrapper
