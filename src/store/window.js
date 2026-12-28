import { INITIAL_Z_INDEX, WINDOW_CONFIG } from "#constants";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";


const useWindowStore = create(immer((set) => ({
  windows: WINDOW_CONFIG,
  nextZIndex: INITIAL_Z_INDEX + 1,

  openWindow: (windowkey, data = null) => set(state => {
    const win = state.windows[windowkey]
    if (!win) return
    win.isOpen = true
    win.isMinimized = false
    win.zIndex = state.nextZIndex
    win.data = data ?? win.data
    state.nextZIndex++

  }),
  closeWindow: (windowkey) => set(state => {
    const win = state.windows[windowkey]
    if (!win) return
    win.isOpen = false
    win.isMinimized = false
    win.isMaximized = false
    win.zIndex = INITIAL_Z_INDEX;
    win.data = null
  }),
  // ponytail: minimizing un-maximizes first, so restore always returns to the windowed rect (genie target stays sane)
  minimizeWindow: (windowkey) => set(state => {
    const win = state.windows[windowkey]
    if (!win?.isOpen || win.isMinimized) return
    win.isMinimized = true
    win.isMaximized = false
  }),
  restoreWindow: (windowkey) => set(state => {
    const win = state.windows[windowkey]
    if (!win?.isOpen || !win.isMinimized) return
    win.isMinimized = false
    win.zIndex = state.nextZIndex++
  }),
  focusWindow: (windowkey) => set(state => {
    const win = state.windows[windowkey]
    if (!win || !win.isOpen || win.isMinimized) return
    const topZIndex = Math.max(0, ...Object.values(state.windows).filter(w => w.isOpen && !w.isMinimized).map(w => w.zIndex))
    if (win.zIndex === topZIndex) return
    win.zIndex = state.nextZIndex++
  }),
  toggleMaximize: (windowkey) => set(state => {
    const win = state.windows[windowkey]
    if (!win || !win.isOpen || win.isMinimized) return
    win.isMaximized = !win.isMaximized
    win.zIndex = state.nextZIndex++
  }),

})))

export default useWindowStore
