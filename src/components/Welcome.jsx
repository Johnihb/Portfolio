import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import React, { useRef } from 'react'


const FONT_WEIGHTS = {
  title:{min:400,max:900 , default :600}
}


const renderText = (text , className , baseWeight=600)=>{
  return [...text].map((char, index)=>{
    return <span key={index} className={className} aria-hidden="true" style={{fontVariationSettings:`'wght' ${baseWeight}`}}>
      {char === ' ' ? '\u00A0' : char}
    </span>
  })
}

const setUpTextHover = (container , type)=>{
  if(!container || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return ()=>{}

  const letters = container.querySelectorAll('span')
  const  {min , max , default : base} = FONT_WEIGHTS[type]

  const animateLetter = (letter , weight , duration=0.25)=>{
    return gsap.to(letter , {
      fontVariationSettings:`'wght' ${weight}`,
      duration,
      ease:'power2.out'
    })
  };

  let rafId = null
  let pendingEvent = null

  const handleMouseMove = (e)=>{
    pendingEvent = e
    if (rafId !== null) return
    rafId = window.requestAnimationFrame(() => {
      rafId = null
      if (!pendingEvent) return
      const {left} = container.getBoundingClientRect()
      const mouseX = pendingEvent.clientX - left

      letters.forEach((letter)=>{
        const {left:l , width:w} = letter.getBoundingClientRect()
        const distance = Math.abs(mouseX - (l -left +  w/2))
        const intensity = Math.exp(-(distance**2)/3000)

        animateLetter(letter , min + intensity * (max - min))
      })
    })
  };

  const handleMouseLeave = ()=>{
    letters.forEach((letter)=>{
      animateLetter(letter , base ,0.3)
    })
  }

  container.addEventListener('mousemove' , handleMouseMove)
  container.addEventListener('mouseleave' , handleMouseLeave)

  return ()=> {
    if (rafId !== null) window.cancelAnimationFrame(rafId)
    container.removeEventListener('mousemove' , handleMouseMove)
    container.removeEventListener('mouseleave' , handleMouseLeave)
  }
}


const Welcome = () => {
  const titleRef =useRef(null)
  const rootRef = useRef(null)

  useGSAP(()=>{
    const titleCleanUp = setUpTextHover(titleRef.current , 'title')

    if (rootRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(
        rootRef.current.querySelectorAll('[data-welcome-in]'),
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power2.out', clearProps: 'opacity' }
      )
    }

    return()=>{
      titleCleanUp?.()
    }
  },[])


  return (
    <section id='welcome' ref={rootRef}>
      <div className="welcome-hero">
        <p className="welcome-eyebrow" data-welcome-in>Hey, I&apos;m Amrit</p>
        <h1 ref={titleRef} className='mt-7' aria-label="Amrit's Portfolio" data-welcome-in>{renderText("Portfolio","font-georama",600)}</h1>
        <p className="welcome-descriptor" data-welcome-in>Builds thoughtful web experiences; this desktop is the portfolio. Open a folder or use the Dock.</p>
        <p className="welcome-f11-hint" data-welcome-in>Press <kbd>F11</kbd> for the full experience</p>
      </div>

      <div className="welcome-mobile-card">
        <p className="eyebrow">Desktop only</p>
        <h2 className="text-xl font-semibold" style={{color:'var(--text-display)'}}>Amrit&apos;s Portfolio</h2>
        <p>This portfolio is designed for desktop screens. On mobile, you can still find me here:</p>
        <div className="welcome-mobile-links">
          <a href="https://github.com/Johnihb" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="mailto:keshwor12@gmail.com">Email</a>
        </div>
      </div>
    </section>
  )
}

export default Welcome
