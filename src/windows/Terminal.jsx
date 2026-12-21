import WindowControls from '#components/WindowControl'
import { locations, socials, techStack } from '#constants'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import { useEffect, useRef, useState } from 'react'

const COMMANDS = ['help', 'about', 'skills', 'tech', 'projects', 'ls', 'contact', 'socials', 'whoami', 'pwd', 'date', 'echo', 'history', 'neofetch', 'open', 'cat', 'git', 'npm', 'code', 'status', 'uptime', 'exit', 'quit', 'logout', 'clear', 'cls', 'sudo', 'rm']
const WINDOW_ALIASES = { portfolio: 'finder', finder: 'finder', articles: 'safari', safari: 'safari', gallery: 'photos', photos: 'photos', contact: 'contact', resume: 'resume' }
const BANNER = 'Amrit Portfolio CLI v1.0.0\nType help to explore the portfolio, or open <app> to launch a window.'

const Terminal = () => {
  const { closeWindow, openWindow } = useWindowStore()
  const [entries, setEntries] = useState([{ id: 'welcome', type: 'banner', text: BANNER }])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [draft, setDraft] = useState('')
  const [running, setRunning] = useState(false)
  const inputRef = useRef(null)
  const outputRef = useRef(null)
  const timersRef = useRef(new Set())
  const friendRef = useRef(null)
  const friendDragRef = useRef(null)
  const [friendPosition, setFriendPosition] = useState(null)

  const schedule = (callback, delay) => {
    const timer = window.setTimeout(() => {
      timersRef.current.delete(timer)
      callback()
    }, delay)
    timersRef.current.add(timer)
  }

  const cancel = () => {
    timersRef.current.forEach(window.clearTimeout)
    timersRef.current.clear()
    setRunning(false)
    setEntries(current => current.filter(entry => entry.type !== 'status'))
  }

  useEffect(() => () => cancel(), [])
  useEffect(() => {
    outputRef.current?.scrollIntoView({ block: 'end' })
  }, [entries])

  const getResponse = (rawCommand) => {
    const [rawName = '', ...arguments_] = rawCommand.trim().replace(/^\//, '').split(/\s+/)
    const command = rawName.toLowerCase()
    const argument = arguments_.join(' ')
    const projects = locations.work.children.map(project => '• ' + project.name).join('\n')

    if (['clear', 'cls'].includes(command)) return { clear: true }
    if (['help', '?'].includes(command)) return { text: 'COMMANDS\n  about                 Meet Amrit\n  skills, tech          View the stack\n  projects, ls          List selected work\n  contact, socials      Find Amrit online\n  open <app>            Launch portfolio, articles, gallery, contact, or resume\n  cat <file>            Read about.txt, projects.txt, or README.md\n\nDEV TOOLS\n  git [status|log]      Show portfolio Git details\n  npm [run <script>]    Show project scripts\n  code .                Open editor hint\n  status  uptime        Inspect this portfolio session\n\nSHELL\n  whoami  pwd  date  echo <text>  history  neofetch  clear  exit' }
    if (command === 'about') return { text: locations.about.children.find(item => item.name === 'about-me.txt')?.description.join(' ') || 'A developer building thoughtful web experiences.' }
    if (['skills', 'tech'].includes(command)) return { text: 'TECH STACK\n' + techStack.map(({ category, items }) => '✓ ' + category.padEnd(10) + ' ' + items.join(', ')).join('\n') }
    if (['projects', 'ls'].includes(command)) return { text: 'SELECTED WORK\n' + projects + '\n\nUse open portfolio to explore the project files.' }
    if (['contact', 'socials'].includes(command)) return { text: 'CONTACT\n' + socials.map(({ text, link }) => '• ' + text + ': ' + link).join('\n') + '\n• Email: keshwor12@gmail.com' }
    if (command === 'whoami') return { text: 'amrit — web developer, coffee-powered problem solver.' }
    if (command === 'pwd') return { text: '/portfolio/amrit' }
    if (command === 'date') return { text: new Date().toString() }
    if (command === 'echo') return { text: argument || '' }
    if (command === 'history') return { text: history.length ? history.map((item, index) => String(index + 1).padStart(3) + '  ' + item).join('\n') : 'No commands in this session yet.' }
    if (command === 'neofetch') return { text: '       /\\\n      /  \\     amrit@portfolio\n     / /\\ \\    ----------------\n    / ____ \\   role: web developer\n   /_/    \\_\\  stack: React, Next.js, Node.js\n                status: building useful things' }
    if (command === 'cat') {
      const file = argument.toLowerCase()
      if (['about.txt', 'about'].includes(file)) return { text: locations.about.children.find(item => item.name === 'about-me.txt')?.description.join(' ') || 'about.txt is unavailable.' }
      if (['projects.txt', 'projects'].includes(file)) return { text: projects }
      if (['readme.md', 'readme'].includes(file)) return { text: 'Amrit’s macOS-inspired portfolio, built with React, Tailwind CSS, GSAP, and a little terminal magic.' }
      return { type: 'error', text: 'Usage: cat <about.txt|projects.txt|README.md>' }
    }
    if (command === 'git') {
      if (!argument || argument === 'status') return { text: 'On branch main\nYour portfolio is looking clean.' }
      if (argument === 'log') return { text: '● feat: make the terminal interactive\n● feat: add portfolio windows\n● init: build Amrit’s portfolio' }
      return { type: 'error', text: 'Usage: git <status|log>' }
    }
    if (command === 'npm') return { text: argument ? '✓ Simulated: npm ' + argument + '\nThis portfolio is ready to run.' : 'Scripts available: dev, build, preview, lint' }
    if (command === 'code') return { type: 'muted', text: 'Editor ready. This is a browser portfolio, so no desktop editor was launched.' }
    if (command === 'status') return { text: '✓ Portfolio online\n✓ Terminal interactive\n✓ All systems creatively operational' }
    if (command === 'uptime') return { text: 'This portfolio has been ready to impress since you opened it.' }
    if (command === 'open') {
      const alias = argument.toLowerCase()
      if (!Object.prototype.hasOwnProperty.call(WINDOW_ALIASES, alias)) {
        return { type: 'error', text: 'Usage: open <portfolio|articles|gallery|contact|resume>' }
      }
      const target = WINDOW_ALIASES[alias]
      openWindow(target)
      return { text: '✓ Opened ' + (argument || target) + '.' }
    }
    if (command === 'sudo') return { type: 'muted', text: 'Nice try. You already have enough power here.' }
    if (command === 'rm') return { type: 'muted', text: 'Nothing was removed. This is a portfolio, not a production server.' }
    if (['exit', 'quit', 'logout'].includes(command)) {
      closeWindow('terminal')
      return { clear: true }
    }
    return { type: 'error', text: 'command not found: ' + rawName + '\nType help to see available commands.' }
  }

  const stream = (id, text) => {
    let index = 0
    const write = () => {
      index += 2
      setEntries(current => current.map(entry => entry.id === id ? { ...entry, text: text.slice(0, index) } : entry))
      if (index < text.length) schedule(write, 8)
      else setRunning(false)
    }
    write()
  }

  const runCommand = (rawCommand) => {
    const command = rawCommand.trim()
    if (!command || running) return
    const commandEntry = { id: crypto.randomUUID(), type: 'command', text: command }
    const response = getResponse(command)
    setInput('')
    setHistory(current => [...current, command])
    setHistoryIndex(-1)
    setDraft('')
    if (response.clear) {
      setEntries([])
      return
    }
    const statusId = crypto.randomUUID()
    setRunning(true)
    setEntries(current => [...current, commandEntry, { id: statusId, type: 'status', text: '⠋ Thinking…  ⎿ Ran portfolio_cli' }])
    schedule(() => {
      const outputId = crypto.randomUUID()
      setEntries(current => [...current.filter(entry => entry.id !== statusId), { id: outputId, type: response.type || 'output', text: '' }])
      stream(outputId, response.text)
    }, 360)
  }

  const handleKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') {
      event.preventDefault()
      cancel()
      setEntries([])
      return
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c') {
      if (event.currentTarget.selectionStart !== event.currentTarget.selectionEnd) return
      event.preventDefault()
      cancel()
      return
    }
    if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault()
      const nextIndex = Math.min(historyIndex + 1, history.length - 1)
      if (historyIndex === -1) setDraft(input)
      setHistoryIndex(nextIndex)
      setInput(history[history.length - 1 - nextIndex])
      return
    }
    if (event.key === 'ArrowDown' && historyIndex >= 0) {
      event.preventDefault()
      const nextIndex = historyIndex - 1
      setHistoryIndex(nextIndex)
      setInput(nextIndex < 0 ? draft : history[history.length - 1 - nextIndex])
      return
    }
    if (event.key === 'Tab') {
      if (event.shiftKey || input.includes(' ')) return
      const matches = COMMANDS.filter(command => command.startsWith(input.toLowerCase()))
      if (matches.length === 1) {
        event.preventDefault()
        setInput(matches[0] + ' ')
      } else if (matches.length > 1) {
        event.preventDefault()
        setEntries(current => [...current, { id: crypto.randomUUID(), type: 'muted', text: matches.join('   ') }])
      }
    }
  }

  const startFriendDrag = (event) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const friend = event.currentTarget
    const shell = friend.parentElement
    if (!shell) return
    const friendBounds = friend.getBoundingClientRect()
    const shellBounds = shell.getBoundingClientRect()
    const inputHeight = shell.querySelector('.terminal-input')?.offsetHeight || 0
    friendDragRef.current = {
      id: event.pointerId,
      offsetX: event.clientX - friendBounds.left,
      offsetY: event.clientY - friendBounds.top,
      shellBounds,
      min: 8,
      maxLeft: shellBounds.width - friend.offsetWidth - 8,
      maxTop: shellBounds.height - friend.offsetHeight - inputHeight - 8,
    }
    setFriendPosition({
      left: Math.min(Math.max(8, friendBounds.left - shellBounds.left), friendDragRef.current.maxLeft),
      top: Math.min(Math.max(8, friendBounds.top - shellBounds.top), friendDragRef.current.maxTop),
    })
    friend.setPointerCapture(event.pointerId)
  }

  const moveFriend = (event) => {
    const drag = friendDragRef.current
    const friend = friendRef.current
    if (!drag || drag.id !== event.pointerId || !friend) return
    const left = Math.min(Math.max(drag.min, event.clientX - drag.shellBounds.left - drag.offsetX), drag.maxLeft)
    const top = Math.min(Math.max(drag.min, event.clientY - drag.shellBounds.top - drag.offsetY), drag.maxTop)
    setFriendPosition({ left, top })
  }

  const stopFriendDrag = (event) => {
    if (friendDragRef.current?.id !== event.pointerId) return
    friendDragRef.current = null
    event.currentTarget.releasePointerCapture(event.pointerId)
  }

  const moveFriendWithKeyboard = (event) => {
    const steps = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }
    const step = steps[event.key]
    const friend = friendRef.current
    const shell = friend?.parentElement
    if (!step || !friend || !shell) return
    event.preventDefault()
    const friendBounds = friend.getBoundingClientRect()
    const shellBounds = shell.getBoundingClientRect()
    const inputHeight = shell.querySelector('.terminal-input')?.offsetHeight || 0
    const left = Math.min(Math.max(8, friendBounds.left - shellBounds.left + step[0]), shellBounds.width - friend.offsetWidth - 8)
    const top = Math.min(Math.max(8, friendBounds.top - shellBounds.top + step[1]), shellBounds.height - friend.offsetHeight - inputHeight - 8)
    setFriendPosition({ left, top })
  }

  return <>
    <div id="window-header">
      <WindowControls target="terminal" />
      <h2>Portfolio CLI</h2>
    </div>
    <div className="terminal-shell" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-output" aria-live="polite">
        {entries.map(entry => <pre key={entry.id} className={'terminal-' + entry.type}>{entry.type === 'command' && <span>❯ </span>}{entry.text}</pre>)}
        <div ref={outputRef} />
      </div>
      <button
        ref={friendRef}
        type="button"
        className={'terminal-friend' + (friendPosition ? ' is-moved' : '')}
        style={friendPosition || undefined}
        aria-label="Byte, a tiny terminal companion. Drag or use arrow keys to move."
        title="Drag Byte around the terminal"
        onClick={event => event.stopPropagation()}
        onPointerDown={startFriendDrag}
        onPointerMove={moveFriend}
        onPointerUp={stopFriendDrag}
        onPointerCancel={stopFriendDrag}
        onKeyDown={moveFriendWithKeyboard}
      ><span>•ᴗ•</span></button>
      <form className="terminal-input" onSubmit={event => { event.preventDefault(); runCommand(input) }}>
        <span>❯</span>
        <input ref={inputRef} value={input} onChange={event => setInput(event.target.value)} onKeyDown={handleKeyDown} spellCheck="false" autoComplete="off" aria-label="Terminal command" />
        <i aria-hidden="true" />
      </form>
    </div>
  </>
}

const TerminalWindow = WindowWrapper(Terminal, 'terminal')

export default TerminalWindow
