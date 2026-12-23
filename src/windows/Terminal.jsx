import WindowControls from '#components/WindowControl'
import { locations, socials, techStack } from '#constants'
import neofetchArt from '#constants/portrait-ascii.txt?raw'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import { useEffect, useRef, useState } from 'react'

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
const WINDOW_ALIASES = { portfolio: 'finder', finder: 'finder', articles: 'safari', safari: 'safari', gallery: 'photos', photos: 'photos', contact: 'contact', resume: 'resume' }
const BANNER = 'AMRIT’S PORTFOLIO\nLocal workspace · ready\n\nType / to browse every command, or type help for command reference.'
const uid = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)

const Terminal = () => {
  const { closeWindow, openWindow } = useWindowStore()
  const isOpen = useWindowStore(state => state.windows.terminal.isOpen)
  const isMaximized = useWindowStore(state => state.windows.terminal.isMaximized)
  const [entries, setEntries] = useState([{ id: 'welcome', type: 'banner', text: BANNER }])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [draft, setDraft] = useState('')
  const [running, setRunning] = useState(false)
  const [suggestionIndex, setSuggestionIndex] = useState(0)
  const [suggestionsDismissed, setSuggestionsDismissed] = useState(false)
  const inputRef = useRef(null)
  const outputRef = useRef(null)
  const shellRef = useRef(null)
  const activeOptionRef = useRef(null)
  const stickRef = useRef(true)
  const timersRef = useRef(new Set())
  const friendRef = useRef(null)
  const friendDragRef = useRef(null)
  const [friendPosition, setFriendPosition] = useState(null)

  const isSlashPalette = /^\/[^\s]*$/.test(input) && !suggestionsDismissed
  const slashQuery = input.slice(1).toLowerCase()
  const suggestions = isSlashPalette
    ? COMMANDS.filter(command => command.startsWith(slashQuery))
    : []
  const activeSuggestionIndex = Math.min(suggestionIndex, Math.max(suggestions.length - 1, 0))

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

  const cancel = () => {
    clearTimers()
    setRunning(false)
    setEntries(current => current.filter(entry => entry.type !== 'status'))
  }

  useEffect(() => () => clearTimers(), [])
  useEffect(() => {
    if (!isOpen) return
    const output = outputRef.current
    if (output && stickRef.current) output.scrollTop = output.scrollHeight
  }, [entries, isOpen])
  useEffect(() => {
    if (!isOpen) return
    // Keep focus on window controls when toggling maximize/restore by keyboard
    if (document.activeElement?.closest?.('#window-controls')) return
    inputRef.current?.focus({ preventScroll: true })
  }, [isOpen, isMaximized])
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
    const shell = shellRef.current
    if (!shell || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setFriendPosition(null))
    observer.observe(shell)
    return () => observer.disconnect()
  }, [])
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
    if (command === 'neofetch') return { type: 'neofetch', text: neofetchArt.trimEnd() + '\n\namrit@portfolio\n----------------\nrole: web developer\nstack: React, Next.js, Node.js\nstatus: building useful things' }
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
      return { reset: true }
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
    const commandEntry = { id: uid(), type: 'command', text: command }
    const response = getResponse(command)
    setInput('')
    setSuggestionsDismissed(false)
    setHistory(current => [...current, command])
    setHistoryIndex(-1)
    setDraft('')
    stickRef.current = true
    if (response.clear) {
      setEntries([])
      return
    }
    if (response.reset) {
      setEntries([{ id: 'welcome', type: 'banner', text: BANNER }])
      return
    }
    const statusId = uid()
    setRunning(true)
    setEntries(current => [...current, commandEntry, { id: statusId, type: 'status', text: '⠋ Thinking…  ⎿ Read portfolio context' }])
    schedule(() => {
      const outputId = uid()
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      setEntries(current => [...current.filter(entry => entry.id !== statusId), { id: outputId, type: response.type || 'text', text: '' }])
      if (response.type === 'neofetch' || reduceMotion) {
        setEntries(current => current.map(entry => entry.id === outputId ? { ...entry, text: response.text } : entry))
        setRunning(false)
      } else {
        stream(outputId, response.text)
      }
    }, 360)
  }

  const selectSuggestion = (command) => {
    setInput('/' + command + ' ')
    setHistoryIndex(-1)
    setSuggestionsDismissed(false)
    inputRef.current?.focus()
  }

  const handleInputChange = (event) => {
    setInput(event.target.value)
    setSuggestionIndex(0)
    setHistoryIndex(-1)
    setSuggestionsDismissed(false)
  }

  const handleKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return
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
    if (isSlashPalette && suggestions.length) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const direction = event.key === 'ArrowDown' ? 1 : -1
        setSuggestionIndex(current => (current + direction + suggestions.length) % suggestions.length)
        return
      }
      if (event.key === 'Tab' || event.key === 'Enter') {
        event.preventDefault()
        if (event.key === 'Enter' && suggestions[activeSuggestionIndex] === slashQuery) runCommand(input)
        else selectSuggestion(suggestions[activeSuggestionIndex])
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        setSuggestionsDismissed(true)
        return
      }
    }
    if (isSlashPalette && event.key === 'Escape') {
      event.preventDefault()
      setSuggestionsDismissed(true)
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
      if (!input || event.shiftKey || input.includes(' ')) return
      const matches = COMMANDS.filter(command => command.startsWith(input.toLowerCase()))
      if (matches.length === 1) {
        event.preventDefault()
        setHistoryIndex(-1)
        setInput(matches[0] + ' ')
      } else if (matches.length > 1) {
        event.preventDefault()
        setEntries(current => [...current, { id: uid(), type: 'muted', text: matches.join('   ') }])
      }
    }
  }

  const handleOutputScroll = (event) => {
    const output = event.currentTarget
    stickRef.current = output.scrollHeight - output.scrollTop - output.clientHeight < 24
  }

  const focusInput = (event) => {
    if (event.target.closest?.('.terminal-suggestions,.terminal-friend,#window-controls')) return
    if (!window.getSelection()?.isCollapsed) return
    inputRef.current?.focus({ preventScroll: true })
  }

  const startFriendDrag = (event) => {
    if (event.button !== 0) return
    event.stopPropagation()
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
      <div className="sr-only" aria-live="polite" aria-atomic="true">{running ? '' : entries[entries.length - 1]?.text || ''}</div>
      <div ref={outputRef} className="terminal-output" onScroll={handleOutputScroll}>
        {entries.map(entry => <pre key={entry.id} className={'terminal-' + entry.type}>{entry.type === 'command' && <span>❯ </span>}{entry.text}</pre>)}
      </div>
      <button
        ref={friendRef}
        type="button"
        className={'terminal-friend' + (friendPosition ? ' is-moved' : '')}
        style={friendPosition || undefined}
        aria-label="Byte, a tiny terminal companion. Drag or use arrow keys to move."
        title="Drag Byte around the terminal"
        onClick={event => event.stopPropagation()}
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
            {suggestions.map((command, index) => <button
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
              <code>/{command}</code>
              <span>{COMMAND_DETAILS[command]}</span>
            </button>)}
          </div> : <p className="terminal-suggestions-empty">No existing command matches “/{slashQuery}”.</p>}
          <div className="terminal-suggestions-foot"><kbd>↑↓</kbd> navigate <kbd>↵</kbd> select <kbd>esc</kbd> close</div>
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
            placeholder="Ask anything, or type / for commands"
            aria-label="Terminal command"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isSlashPalette && suggestions.length > 0}
            aria-controls={isSlashPalette && suggestions.length ? 'terminal-command-palette' : undefined}
            aria-activedescendant={isSlashPalette && suggestions.length ? 'cmd-' + suggestions[activeSuggestionIndex] : undefined}
          />
          <span className="terminal-input-hint">/ commands</span>
        </form>
      </div>
    </div>
  </>
}

const TerminalWindow = WindowWrapper(Terminal, 'terminal')

export default TerminalWindow
