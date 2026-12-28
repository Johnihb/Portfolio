import WindowControls from '#components/WindowControl'
import { locations, socials, techStack } from '#constants'
import neofetchArt from '#constants/portrait-ascii.txt?raw'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import { Fragment, memo, useEffect, useRef, useState } from 'react'

const COMMANDS = ['help', '?', 'about', 'skills', 'tech', 'projects', 'ls', 'contact', 'socials', 'whoami', 'pwd', 'date', 'echo', 'history', 'neofetch', 'open', 'cat', 'git', 'npm', 'code', 'status', 'uptime', 'exit', 'quit', 'logout', 'clear', 'cls', 'sudo', 'rm']
const COMMAND_DETAILS = {
  help: 'Show every available command',
  '?': 'Show every available command',
  about: 'Read a short introduction',
  skills: 'Inspect the technical stack',
  tech: 'Inspect the technical stack',
  projects: 'List selected work',
  ls: 'List selected work',
  contact: 'Find contact details',
  socials: 'Find social profiles',
  whoami: 'Identify this workspace',
  pwd: 'Print current portfolio path',
  date: 'Print local date and time',
  echo: 'Print supplied text',
  history: 'Review this session',
  neofetch: 'Show portfolio system card',
  open: 'Launch a portfolio window',
  cat: 'Read a portfolio file',
  git: 'Inspect simulated Git details',
  npm: 'Inspect project scripts',
  code: 'Show editor hint',
  status: 'Check portfolio status',
  uptime: 'Check session uptime',
  exit: 'Close this terminal',
  quit: 'Close this terminal',
  logout: 'Close this terminal',
  clear: 'Clear terminal output',
  cls: 'Clear terminal output',
  sudo: 'Request elevated access',
  rm: 'Attempt file removal',
}
const COMMAND_GROUPS = [
  { label: 'Start', commands: ['help', '?', 'about', 'whoami', 'neofetch'] },
  { label: 'Work', commands: ['projects', 'ls', 'contact', 'socials', 'open', 'cat'] },
  { label: 'Dev', commands: ['skills', 'tech', 'git', 'npm', 'code', 'status', 'uptime'] },
  { label: 'Shell', commands: ['pwd', 'date', 'echo', 'history', 'clear', 'cls', 'exit', 'quit', 'logout', 'sudo', 'rm'] },
]
const COMMAND_ALIASES = new Set(['?', 'tech', 'ls', 'socials', 'cls', 'quit', 'logout'])
const ARG_TAKING_COMMANDS = new Set(['open', 'cat', 'echo', 'git', 'npm', 'code'])
const BYTE_QUIPS = [
  'hi, type / for commands',
  'oh, hi.',
  'still here. still tiny.',
  'try neofetch, it loves attention',
  'ask me anything, or drag me around',
]
const ROTATING_PLACEHOLDERS = [
  'Try /neofetch',
  'Try open gallery',
  'Try cat about.txt',
  'Ask anything, or type / for commands',
]
const HEADING_RE = /^[A-Z][A-Z0-9 _\-/&',.()]+$/
const LINK_SPLIT_RE = /(https?:\/\/[^\s]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/

const renderLineContent = (line, lineIndex) => {
  const glyphMatch = line.match(/^(\s*)([✓•●])(\s+)(.*)$/)
  const glyphPrefix = glyphMatch ? `${glyphMatch[1]}${glyphMatch[2]}${glyphMatch[3]}` : ''
  const glyphText = glyphMatch ? `${glyphMatch[1]}${glyphMatch[2]}` : ''
  const rest = glyphMatch ? glyphMatch[4] : line
  let labelUsed = false

  const renderedRest = rest.split(LINK_SPLIT_RE).map((part, partIndex) => {
    if (!part) return null
    const isLink = /^https?:\/\//.test(part) || EMAIL_RE.test(part)
    if (isLink) {
      const href = /^https?:\/\//.test(part) ? part : `mailto:${part}`
      return (
        <a
          key={`${lineIndex}-link-${partIndex}`}
          className="term-link"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={event => event.stopPropagation()}
        >{part}</a>
      )
    }
    if (!labelUsed) {
      const labelMatch = part.match(/^([A-Za-z][A-Za-z0-9 _/-]{0,19}:)(?=\s|$)/)
      if (labelMatch) {
        labelUsed = true
        return (
          <Fragment key={`${lineIndex}-text-${partIndex}`}>
            <span className="term-label">{labelMatch[1]}</span>
            {part.slice(labelMatch[1].length)}
          </Fragment>
        )
      }
    }
    return <Fragment key={`${lineIndex}-text-${partIndex}`}>{part}</Fragment>
  })

  return (
    <>
      {glyphMatch && <span className="term-glyph">{glyphText}</span>}
      {glyphMatch ? glyphPrefix.slice(glyphText.length) : null}
      {renderedRest}
    </>
  )
}

const renderEntryText = (entry) => {
  if (!entry.text || ['command', 'banner', 'neofetch'].includes(entry.type)) return entry.text
  const lines = entry.text.split('\n')
  return lines.map((line, lineIndex) => {
    const trimmed = line.trim()
    const isHeading = trimmed.length >= 3 && HEADING_RE.test(trimmed)
    return (
      <Fragment key={lineIndex}>
        <span className={isHeading ? 'term-heading' : undefined}>{renderLineContent(line, lineIndex)}</span>
        {lineIndex < lines.length - 1 ? '\n' : null}
      </Fragment>
    )
  })
}

// memo: entries keep identity unless their text changes (streaming), so typing/scrolling/dragging Byte never re-renders history
const TerminalEntry = memo(({ entry }) => {
  // Neofetch: art and info card are one entry text; render info separately so it can be larger than the fluid-sized art
  if (entry.type === 'neofetch') {
    const [art, info] = entry.text.split('\n\n')
    return (
      <>
        <pre className="terminal-neofetch" aria-hidden="true">{art}</pre>
        {info && <div className="terminal-neofetch-info" aria-hidden="true">{info}</div>}
      </>
    )
  }
  return (
    <pre className={'terminal-' + entry.type}>
      {entry.type === 'command' && <span>~ ❯ </span>}
      {renderEntryText(entry)}
    </pre>
  )
})

const WINDOW_ALIASES = { portfolio: 'finder', finder: 'finder', articles: 'safari', safari: 'safari', gallery: 'photos', photos: 'photos', contact: 'contact', resume: 'resume' }
const BANNER = 'AMRIT’S PORTFOLIO\nLocal workspace · ready\n\nType / to browse every command, or type help for command reference.'
const uid = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)

const Terminal = () => {
  const closeWindow = useWindowStore(state => state.closeWindow)
  const openWindow = useWindowStore(state => state.openWindow)
  const isOpen = useWindowStore(state => state.windows.terminal.isOpen)
  const isMaximized = useWindowStore(state => state.windows.terminal.isMaximized)
  const isMinimized = useWindowStore(state => state.windows.terminal.isMinimized)
  const [entries, setEntries] = useState([{ id: 'welcome', type: 'banner', text: BANNER }])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [draft, setDraft] = useState('')
  const [running, setRunning] = useState(false)
  const [suggestionIndex, setSuggestionIndex] = useState(0)
  const [suggestionsDismissed, setSuggestionsDismissed] = useState(false)
  const [showJump, setShowJump] = useState(false)
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [quipIndex, setQuipIndex] = useState(-1)
  const inputRef = useRef(null)
  const outputRef = useRef(null)
  const shellRef = useRef(null)
  const activeOptionRef = useRef(null)
  const stickRef = useRef(true)
  const timersRef = useRef(new Set())
  const streamRef = useRef(null)
  const friendRef = useRef(null)
  const friendDragRef = useRef(null)
  const friendPositionRef = useRef(null)
  const byteMovedRef = useRef(false)
  const byteTimerRef = useRef(null)
  const [friendPosition, setFriendPosition] = useState(null)

  const isSlashPalette = /^\/[^\s]*$/.test(input) && !suggestionsDismissed
  const slashQuery = input.slice(1).toLowerCase()
  // Grouped (visual) order: ArrowUp/Down index must match the rendered list order
  const suggestions = isSlashPalette
    ? COMMAND_GROUPS.flatMap(({ commands }) => commands.filter(command => command.startsWith(slashQuery)))
    : []
  const activeSuggestionIndex = Math.min(suggestionIndex, Math.max(suggestions.length - 1, 0))
  const quip = quipIndex >= 0 ? BYTE_QUIPS[quipIndex % BYTE_QUIPS.length] : null

  const schedule = (callback, delay) => {
    const timer = window.setTimeout(() => {
      timersRef.current.delete(timer)
      callback()
    }, delay)
    timersRef.current.add(timer)
  }

  const clearTimers = () => {
    timersRef.current.forEach(window.clearTimeout)
    timersRef.current.clear()
  }

  const skipStream = () => {
    if (!streamRef.current) return false
    const { id, text } = streamRef.current
    streamRef.current = null
    clearTimers()
    setEntries(current => current.map(entry => entry.id === id ? { ...entry, text } : entry))
    setRunning(false)
    return true
  }

  const cancel = () => {
    streamRef.current = null
    clearTimers()
    setRunning(false)
    setEntries(current => current.filter(entry => entry.type !== 'status'))
  }

  useEffect(() => () => {
    clearTimers()
    if (byteTimerRef.current) window.clearTimeout(byteTimerRef.current)
  }, [])
  useEffect(() => {
    if (!isOpen) return
    const output = outputRef.current
    if (output && stickRef.current) {
      output.scrollTop = output.scrollHeight
    }
  }, [entries, isOpen, isMaximized])
  useEffect(() => {
    if (!isOpen) return
    // Keep focus on window controls when toggling maximize/restore by keyboard
    if (document.activeElement?.closest?.('#window-controls')) return
    inputRef.current?.focus({ preventScroll: true })
  }, [isOpen, isMaximized, isMinimized])
  useEffect(() => {
    const option = activeOptionRef.current
    const list = option?.closest('.terminal-suggestions-list')
    if (!isSlashPalette || !option || !list) return
    const optionRect = option.getBoundingClientRect()
    const listRect = list.getBoundingClientRect()
    if (optionRect.top < listRect.top) list.scrollTop -= listRect.top - optionRect.top
    else if (optionRect.bottom > listRect.bottom) list.scrollTop += optionRect.bottom - listRect.bottom
  }, [isSlashPalette, activeSuggestionIndex, slashQuery])
  useEffect(() => {
    const id = window.setInterval(() => {
      setPlaceholderIndex(current => (current + 1) % ROTATING_PLACEHOLDERS.length)
    }, 4000)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => {
    friendPositionRef.current = friendPosition
  }, [friendPosition])
  useEffect(() => {
    const shell = shellRef.current
    if (!shell || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      const shellEl = shellRef.current
      const friend = friendRef.current
      const pos = friendPositionRef.current
      if (!shellEl || !friend || !pos) return
      const composerHeight = shellEl.querySelector('.terminal-composer')?.offsetHeight || 0
      const maxLeft = Math.max(8, shellEl.clientWidth - friend.offsetWidth - 8)
      const maxTop = Math.max(8, shellEl.clientHeight - friend.offsetHeight - composerHeight - 8)
      const left = Math.min(Math.max(8, pos.left), maxLeft)
      const top = Math.min(Math.max(8, pos.top), maxTop)
      if (left !== pos.left || top !== pos.top) setFriendPosition({ left, top })
    })
    observer.observe(shell)
    return () => observer.disconnect()
  }, [])
  const getResponse = (rawCommand, historyList = history) => {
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
    if (command === 'whoami') return { text: 'amrit: web developer, coffee-powered problem solver.' }
    if (command === 'pwd') return { text: '/portfolio/amrit' }
    if (command === 'date') return { text: new Date().toString() }
    if (command === 'echo') return { text: argument || '' }
    if (command === 'history') return { text: historyList.length ? historyList.map((item, index) => String(index + 1).padStart(3) + '  ' + item).join('\n') : 'No commands in this session yet.' }
    if (command === 'neofetch') return { type: 'neofetch', text: neofetchArt.trimEnd() + '\n\namrit@portfolio\n----------------\nrole: web developer\nstack: React, Next.js, Node.js\nstatus: building useful things' }
    if (command === 'cat') {
      const file = argument.toLowerCase()
      if (['about.txt', 'about'].includes(file)) return { text: locations.about.children.find(item => item.name === 'about-me.txt')?.description.join(' ') || 'about.txt is unavailable.' }
      if (['projects.txt', 'projects'].includes(file)) return { text: projects }
      if (['readme.md', 'readme'].includes(file)) return { text: 'Amrit’s macOS-inspired portfolio, built with React, Tailwind CSS, GSAP, and a little terminal magic.' }
      return { type: 'muted', text: 'Usage: cat <about.txt|projects.txt|README.md>' }
    }
    if (command === 'git') {
      if (!argument || argument === 'status') return { text: 'On branch main\nYour portfolio is looking clean.' }
      if (argument === 'log') return { text: '● feat: make the terminal interactive\n● feat: add portfolio windows\n● init: build Amrit’s portfolio' }
      return { type: 'muted', text: 'Usage: git <status|log>' }
    }
    if (command === 'npm') return { text: argument ? '✓ Simulated: npm ' + argument + '\nThis portfolio is ready to run.' : 'Scripts available: dev, build, preview, lint' }
    if (command === 'code') return { type: 'muted', text: 'Editor ready. This is a browser portfolio, so no desktop editor was launched.' }
    if (command === 'status') return { text: '✓ Portfolio online\n✓ Terminal interactive\n✓ All systems creatively operational' }
    if (command === 'uptime') return { text: 'This portfolio has been ready to impress since you opened it.' }
    if (command === 'open') {
      const alias = argument.toLowerCase()
      if (!Object.prototype.hasOwnProperty.call(WINDOW_ALIASES, alias)) {
        return { type: 'muted', text: 'Usage: open <portfolio|articles|gallery|contact|resume>' }
      }
      const target = WINDOW_ALIASES[alias]
      openWindow(target)
      return { text: '✓ Opened ' + (argument || target) + '.' }
    }
    if (command === 'sudo') return { type: 'muted', text: 'Nice try. You already have enough power here.' }
    if (command === 'rm') return { type: 'muted', text: 'Nothing was removed. This is a portfolio, not a production server.' }
    if (['exit', 'quit', 'logout'].includes(command)) {
      closeWindow('terminal')
      return { reset: true }
    }
    return { type: 'error', text: 'command not found: ' + rawName + '\nType help to see available commands.' }
  }

  const stream = (id, text) => {
    streamRef.current = { id, text }
    let index = 0
    const write = () => {
      index += 4
      setEntries(current => current.map(entry => entry.id === id ? { ...entry, text: text.slice(0, index) } : entry))
      if (index < text.length) schedule(write, 16)
      else {
        streamRef.current = null
        setRunning(false)
      }
    }
    write()
  }

  const runCommand = (rawCommand) => {
    const command = rawCommand.trim()
    if (!command) return
    if (streamRef.current) skipStream()
    const commandEntry = { id: uid(), type: 'command', text: command }
    const response = getResponse(command, [...history, command])
    setInput('')
    setSuggestionIndex(0)
    setSuggestionsDismissed(false)
    setHistory(current => [...current, command])
    setHistoryIndex(-1)
    setDraft('')
    stickRef.current = true
    setShowJump(false)
    if (response.clear) {
      streamRef.current = null
      setRunning(false)
      stickRef.current = true
      setShowJump(false)
      setEntries([])
      return
    }
    if (response.reset) {
      streamRef.current = null
      setRunning(false)
      setEntries([{ id: 'welcome', type: 'banner', text: BANNER }])
      return
    }
    const outputId = uid()
    setRunning(true)
    setEntries(current => [...current, commandEntry, { id: outputId, type: response.type || 'text', text: '' }])
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (response.type === 'neofetch' || reduceMotion) {
      setEntries(current => current.map(entry => entry.id === outputId ? { ...entry, text: response.text } : entry))
      setRunning(false)
    } else {
      stream(outputId, response.text)
    }
  }

  const selectSuggestion = (command) => {
    setInput('/' + command + ' ')
    setSuggestionIndex(0)
    setHistoryIndex(-1)
    setSuggestionsDismissed(false)
    inputRef.current?.focus()
  }

  const handleInputChange = (event) => {
    setInput(event.target.value)
    setSuggestionIndex(0)
    // Keep historyIndex: editing a recalled entry must not strand ArrowDown or overwrite the saved draft
    setSuggestionsDismissed(false)
  }

  const handleKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return
    // No skipStream on keydown: arrows/typing during streaming must not dump the whole output
    // (runCommand already fast-forwards a running stream before executing the next command)
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') {
      event.preventDefault()
      cancel()
      stickRef.current = true
      setShowJump(false)
      setEntries([])
      return
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c') {
      if (event.currentTarget.selectionStart !== event.currentTarget.selectionEnd) return
      event.preventDefault()
      cancel()
      setInput('')
      setHistoryIndex(-1)
      setDraft('')
      return
    }
    if (isSlashPalette && event.key === 'Escape') {
      event.preventDefault()
      setSuggestionsDismissed(true)
      return
    }
    if (isSlashPalette && suggestions.length) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const direction = event.key === 'ArrowDown' ? 1 : -1
        setSuggestionIndex(current => (current + direction + suggestions.length) % suggestions.length)
        return
      }
      if (event.key === 'Tab') {
        event.preventDefault()
        selectSuggestion(suggestions[activeSuggestionIndex])
        return
      }
      if (event.key === 'Enter') {
        event.preventDefault()
        const selected = suggestions[activeSuggestionIndex]
        if (ARG_TAKING_COMMANDS.has(selected)) selectSuggestion(selected)
        else runCommand(selected)
        return
      }
    }
    if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault()
      const nextIndex = Math.min(historyIndex + 1, history.length - 1)
      if (historyIndex === -1) setDraft(input)
      // Dismiss palette: a recalled "/cmd" must not hijack subsequent ArrowUp/Down into suggestion cycling
      setSuggestionsDismissed(true)
      setSuggestionIndex(0)
      setHistoryIndex(nextIndex)
      setInput(history[history.length - 1 - nextIndex])
      return
    }
    if (event.key === 'ArrowDown' && historyIndex >= 0) {
      event.preventDefault()
      const nextIndex = historyIndex - 1
      setSuggestionsDismissed(true)
      setSuggestionIndex(0)
      setHistoryIndex(nextIndex)
      setInput(nextIndex < 0 ? draft : history[history.length - 1 - nextIndex])
      return
    }
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      event.preventDefault()
      const output = outputRef.current
      if (output) output.scrollBy({ top: (event.key === 'PageDown' ? 1 : -1) * output.clientHeight * 0.9 })
      return
    }
    if (event.key === 'Tab' && input && !event.shiftKey && !input.includes(' ')) {
      // preventDefault before branching: zero matches must not let focus escape to the Byte button
      event.preventDefault()
      const query = input.toLowerCase().replace(/^\//, '')
      const matches = COMMANDS.filter(command => command.startsWith(query))
      if (matches.length === 1) {
        setHistoryIndex(-1)
        setInput((input.startsWith('/') ? '/' : '') + matches[0] + ' ')
      } else if (matches.length > 1) {
        stickRef.current = true
        setShowJump(false)
        setEntries(current => [...current, { id: uid(), type: 'muted', text: matches.join('   ') }])
      }
    }
  }

  const handleOutputScroll = (event) => {
    const output = event.currentTarget
    const atBottom = output.scrollHeight - output.scrollTop - output.clientHeight < 24
    stickRef.current = atBottom
    // Bail out when unchanged so scroll events don't re-render the terminal per tick
    setShowJump(current => (current === !atBottom ? current : !atBottom))
  }

  const jumpToBottom = () => {
    const output = outputRef.current
    stickRef.current = true
    if (output) output.scrollTop = output.scrollHeight
    setShowJump(false)
    inputRef.current?.focus({ preventScroll: true })
  }

  const focusInput = (event) => {
    if (event.target.closest?.('.terminal-suggestions,.terminal-friend,#window-controls')) return
    if (event.target.closest?.('.terminal-output pre')) return
    if (!window.getSelection()?.isCollapsed) return
    inputRef.current?.focus({ preventScroll: true })
  }

  const cycleQuip = () => {
    setQuipIndex(current => current + 1)
    if (byteTimerRef.current) window.clearTimeout(byteTimerRef.current)
    byteTimerRef.current = window.setTimeout(() => setQuipIndex(-1), 2400)
  }

  const handleFriendClick = (event) => {
    event.stopPropagation()
    if (byteMovedRef.current) {
      byteMovedRef.current = false
      return
    }
    inputRef.current?.focus({ preventScroll: true })
    cycleQuip()
  }

  const startFriendDrag = (event) => {
    if (event.button !== 0) return
    event.stopPropagation()
    byteMovedRef.current = false
    const friend = event.currentTarget
    const shell = friend.parentElement
    if (!shell) return
    const friendBounds = friend.getBoundingClientRect()
    const shellBounds = shell.getBoundingClientRect()
    const inputHeight = shell.querySelector('.terminal-composer')?.offsetHeight || 0
    friendDragRef.current = {
      id: event.pointerId,
      offsetX: event.clientX - friendBounds.left,
      offsetY: event.clientY - friendBounds.top,
      shellBounds,
      min: 8,
      maxLeft: Math.max(8, shellBounds.width - friend.offsetWidth - 8),
      maxTop: Math.max(8, shellBounds.height - friend.offsetHeight - inputHeight - 8),
    }
    setFriendPosition({
      left: Math.min(Math.max(8, friendBounds.left - shellBounds.left), friendDragRef.current.maxLeft),
      top: Math.min(Math.max(8, friendBounds.top - shellBounds.top), friendDragRef.current.maxTop),
    })
    friend.setPointerCapture?.(event.pointerId)
  }

  const moveFriend = (event) => {
    const drag = friendDragRef.current
    const friend = friendRef.current
    if (!drag || drag.id !== event.pointerId || !friend) return
    byteMovedRef.current = true
    const left = Math.min(Math.max(drag.min, event.clientX - drag.shellBounds.left - drag.offsetX), drag.maxLeft)
    const top = Math.min(Math.max(drag.min, event.clientY - drag.shellBounds.top - drag.offsetY), drag.maxTop)
    setFriendPosition({ left, top })
  }

  const stopFriendDrag = (event) => {
    if (friendDragRef.current?.id !== event.pointerId) return
    friendDragRef.current = null
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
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
    const inputHeight = shell.querySelector('.terminal-composer')?.offsetHeight || 0
    const maxLeft = Math.max(8, shellBounds.width - friend.offsetWidth - 8)
    const maxTop = Math.max(8, shellBounds.height - friend.offsetHeight - inputHeight - 8)
    const left = Math.min(Math.max(8, friendBounds.left - shellBounds.left + step[0]), maxLeft)
    const top = Math.min(Math.max(8, friendBounds.top - shellBounds.top + step[1]), maxTop)
    setFriendPosition({ left, top })
  }

  const lastEntry = entries[entries.length - 1]
  const announcement = running || !lastEntry
    ? ''
    : lastEntry.type === 'neofetch'
      ? 'neofetch card: web developer, building useful things'
      : (lastEntry.text || '').slice(0, 120)

  return <>
    <div id="window-header" onMouseDown={focusInput} onClick={focusInput}>
      <WindowControls target="terminal" />
      <div className="terminal-title">
        <span aria-hidden="true" />
        <h2>Portfolio CLI</h2>
        <small>local</small>
      </div>
    </div>
    <div ref={shellRef} className="terminal-shell" onMouseDown={focusInput} onClick={focusInput}>
      <div className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</div>
      <div ref={outputRef} className="terminal-output" role="log" aria-label="Terminal output" aria-busy={running} tabIndex={0} onScroll={handleOutputScroll} onWheel={event => { if (event.deltaY < 0) stickRef.current = false }}>
        {entries.map(entry => (
          <TerminalEntry key={entry.id} entry={entry} />
        ))}
      </div>
      {showJump && (
        <button type="button" className="terminal-jump" onClick={jumpToBottom}>
          ↓ latest
        </button>
      )}
      <button
        ref={friendRef}
        type="button"
        className={'terminal-friend' + (friendPosition ? ' is-moved' : '') + (quip ? ' show-label' : '')}
        style={{ ...(friendPosition || {}), ...(quip ? { '--byte-label': `"${quip}"` } : {}) }}
        aria-label="Byte, a tiny terminal companion. Drag or use arrow keys to move, press Enter for a quip."
        title="Drag Byte around the terminal"
        onClick={handleFriendClick}
        onMouseDown={event => event.preventDefault()}
        onPointerDown={startFriendDrag}
        onPointerMove={moveFriend}
        onPointerUp={stopFriendDrag}
        onPointerCancel={stopFriendDrag}
        onKeyDown={moveFriendWithKeyboard}
      ><span>•ᴗ•</span></button>
      <div className="terminal-composer">
        {isSlashPalette && <div className="terminal-suggestions" onMouseDown={event => event.preventDefault()}>
          <div className="terminal-suggestions-head">
            <span>Commands</span>
            <span>{suggestions.length} available</span>
          </div>
          {suggestions.length ? <div id="terminal-command-palette" className="terminal-suggestions-list" role="listbox" aria-label="Existing terminal commands">
            {COMMAND_GROUPS.map(group => {
              const groupCommands = group.commands.filter(command => suggestions.includes(command))
              if (!groupCommands.length) return null
              return (
                <Fragment key={group.label}>
                  <div className="terminal-suggestions-group" aria-hidden="true">{group.label}</div>
                  {groupCommands.map(command => {
                    const index = suggestions.indexOf(command)
                    return (
                      <button
                        key={command}
                        id={'cmd-' + command}
                        ref={index === activeSuggestionIndex ? activeOptionRef : undefined}
                        type="button"
                        role="option"
                        tabIndex={-1}
                        aria-selected={index === activeSuggestionIndex}
                        className={index === activeSuggestionIndex ? 'is-active' : ''}
                        onMouseDown={event => event.preventDefault()}
                        onClick={() => selectSuggestion(command)}
                      >
                        <code className={COMMAND_ALIASES.has(command) ? 'is-alias' : undefined}>/{command}</code>
                        <span>{COMMAND_DETAILS[command]}</span>
                      </button>
                    )
                  })}
                </Fragment>
              )
            })}
          </div> : <p className="terminal-suggestions-empty">No existing command matches “/{slashQuery}”.</p>}
          <div className="terminal-suggestions-foot"><span><kbd>↑↓</kbd> navigate</span><span><kbd>↵</kbd> run · <kbd>esc</kbd> close</span></div>
        </div>}
        <form className="terminal-input" onSubmit={event => { event.preventDefault(); runCommand(input) }}>
          <span>❯</span>
          <input
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            spellCheck="false"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            placeholder={ROTATING_PLACEHOLDERS[placeholderIndex]}
            aria-label="Terminal command"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isSlashPalette}
            aria-controls={isSlashPalette && suggestions.length ? 'terminal-command-palette' : undefined}
            aria-activedescendant={isSlashPalette && suggestions.length ? 'cmd-' + suggestions[activeSuggestionIndex] : undefined}
          />
          {!input && <span className="terminal-input-hint">/ commands</span>}
        </form>
      </div>
    </div>
  </>
}

const TerminalWindow = WindowWrapper(Terminal, 'terminal')

export default TerminalWindow
