# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development
```bash
npm run dev        # Start Vite dev server with HMR
npm run build      # Production build
npm run preview    # Serve production build locally
npm run lint       # Run ESLint
```

### Testing
No test framework is configured. Verify changes by running `npm run dev` and checking the browser.

## Architecture

This is a macOS-style desktop portfolio UI built with React 19, Vite, Tailwind CSS 4, and GSAP. The app renders a wallpaper background with a navbar, dock, and a set of draggable, maximizable windows.

### Module Aliases
- `#components` → `src/components`
- `#constants` → `src/constants`
- `#store` → `src/store`
- `#hoc` → `src/hoc`
- `#windows` → `src/windows`

### Global State (Zustand)

**`src/store/window.js`** — The central window manager. Exposes `openWindow`, `closeWindow`, `focusWindow`, and `toggleMaximize`. Each window type (`finder`, `contact`, `resume`, `safari`, `photos`, `terminal`, `txtfile`, `imgfile`) has a config in `WINDOW_CONFIG` with `isOpen`, `zIndex`, `isMaximized`, and optional `data`. `nextZIndex` auto-increments on focus to bring windows forward.

**`src/store/location.js`** — Finder navigation state. Tracks `activeLocation` (defaults to `WORK_LOCATION`) and allows `setActiveLocation` / `resetActiveLocation`.

### Component Hierarchy

**Layout Layer:**
- `src/main.jsx` — React entry point, mounts `App` in `#root`
- `src/App.jsx` — Renders all components in a `<main>`: `Navbar`, `Welcome`, `Dock`, then all window components
- `src/components/Navbar.jsx` — Top bar with logo, nav links (Projects, Contact, Resume), nav icons, and live clock. Nav links call `openWindow(type)`.
- `src/components/Dock.jsx` — Bottom dock with hover-scaled icons from `dockApps`. Clicking toggles window open/close.
- `src/components/Welcome.jsx` — Center screen title with GSAP-powered letter-weight hover animation.

**Window System:**
- `src/hoc/WindowWrapper.jsx` — Higher-order component that wraps any window component. Manages:
  - Visibility (`display: none/block` based on `isOpen`)
  - Z-index stacking via the store
  - GSAP enter animation (scale/opacity/y from center)
  - Draggable behavior via `gsap/Draggable` (clicking/focusing brings to front)
  - Maximized mode (CSS `.maximized` class on the section)
- `src/components/WindowControl.jsx` — Traffic-light window controls (close, minimize, maximize). Passed a `target` window key.

**Window Components** (all wrapped with `WindowWrapper(Component, 'windowKey')`):
- `src/windows/Finder.jsx` — File browser. Renders sidebar with location tree (`locations.work`, `locations.about`, etc.) and content area. Items open based on `fileType`: `pdf` opens Resume window, `folder` sets active location, `url`/`fig` opens external link via `window.open(href, '_blank')`, other files open data-driven file windows (`txtfile`, `imgfile`).
- `src/windows/Home.jsx` — Desktop icons for projects. Uses `gsap.Draggable` for click detection. Clicking a project opens the Finder with that project's location active.
- `src/windows/Contact.jsx` — Contact info with social links (GitHub, LinkedIn).
- `src/windows/Resume.jsx` — PDF viewer using `react-pdf`. Shows first page inline.
- `src/windows/Safari.jsx` — Blog posts window (currently in "draft mode" with placeholder text).
- `src/windows/Terminal.jsx` — Interactive portfolio CLI that executes built-in commands, keeps command history with arrow-key navigation, and supports Tab completion and matching-command display.
- `src/windows/Photo.jsx` — Gallery window with sidebar filters and a CSS-grid image gallery. Includes a `Mail` icon that opens Gmail compose in a new tab, and a `Search` icon.
- `src/windows/Text.jsx` — Text file viewer. Displays optional image, subtitle, and description array from window `data`.
- `src/windows/Image.jsx` — Image viewer. Displays `imageUrl` from window `data`.

### Data Layer

**`src/constants/index.js`** contains all static data:
- `navLinks` — Navbar links (Projects→finder, Contact→contact, Resume→resume)
- `navIcons` — Navbar icon paths (wifi, search, user, mode)
- `dockApps` — Dock applications with `id`, `name`, `icon`, and `canOpen` flag
- `blogPosts` — Safiari blog entries (currently empty array)
- `techStack` — Terminal categories and items
- `socials` — Contact social links
- `photosLinks` — Gallery sidebar entries
- `gallery` — Gallery images
- `locations` — Finder folder structure (`WORK_LOCATION`, `ABOUT_LOCATION`, `RESUME_LOCATION`, `TRASH_LOCATION`), each with nested children having `fileType`, `href`, `imageUrl`, `position`, `windowPosition`
- `INITIAL_Z_INDEX` and `WINDOW_CONFIG` — Default window states

### Styling

Tailwind CSS 4 is used with `@tailwindcss/vite`. Custom utilities defined in `src/index.css` (`flex-center`, `col-center`, `abs-center`). Window-specific styles are scoped by `#windowKey` selectors. The `.maximized` class (applied by WindowWrapper when maximized) forces fixed fullscreen positioning and adjusts inner component layouts with overrides.

**Window layout pitfalls (do not regress):**
- Never transition layout geometry (`width`, `height`, `left`, `top`, `right`) on `.window-shell`. Toggling `.maximized` would animate through every intermediate width, forcing per-frame content reflow (laggy text maximize, repeated PDF canvas re-renders) and fighting GSAP minimize transforms. Transition paint-only properties (`border-color`, `box-shadow`, `border-radius`) instead.
- Keep `#txtfile .text-doc` full-width in both windowed and maximized states: use `--pad-window` padding and do not add a centered `max-width` column or `scrollbar-gutter: stable`, which caused narrow text with large side gaps and asymmetric spacing.

GSAP animations are used for:
- Window enter/focus animations (via WindowWrapper)
- Dock icon hover scaling (mouse proximity-based)
- Welcome title letter-weight hover (custom character-level animation)
- Finder folder drag-to-open interaction

### File Window Data Flow

File windows (`txtfile`, `imgfile`) are opened via `openWindow(fileType + kind, item)` from Finder. The window component reads `windows[fileType]?.data` to get the item's `imageUrl`, `subtitle`, `name`, and `description`.

### Build Configuration

Vite aliases map `#components`, `#constants`, `#store`, `#hoc`, and `#windows` to their `src/` directories. Tailwind is integrated via the Vite plugin. ESLint uses the flat config format with React hooks and refresh rules.
