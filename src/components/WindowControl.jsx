import { dockApps } from '#constants'
import useWindowStore from '#store/window'
import React from 'react'

const WindowControls = ({ target }) => {

  const { closeWindow, minimizeWindow, toggleMaximize, windows } = useWindowStore()
  const isMaximized = windows[target]?.isMaximized
  // ponytail: file viewers (txtfile/imgfile) have no Dock icon to restore from, so minimize is disabled there; resume restores via its Navbar pill
  const canMinimize = target === 'resume' || dockApps.some(app => app.id === target)

  return (
    <div id='window-controls'>
      <button type="button" className="close" aria-label="Close window" onClick={() => closeWindow(target)} />
      <button type="button" className="minimize" aria-label="Minimize window" disabled={!canMinimize} onClick={() => minimizeWindow(target)} />
      <button
        type="button"
        className="maximize"
        aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
        onClick={() => toggleMaximize(target)}
      />
    </div>
  )
}

export default WindowControls
