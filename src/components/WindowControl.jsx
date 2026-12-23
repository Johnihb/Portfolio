import useWindowStore from '#store/window'
import React from 'react'

const WindowControls = ({ target }) => {

  const { closeWindow, toggleMaximize, windows } = useWindowStore()
  const isMaximized = windows[target]?.isMaximized

  return (
    <div id='window-controls'>
      <button type="button" className="close" aria-label="Close window" onClick={() => closeWindow(target)} />
      <button type="button" className="minimize" aria-label="Minimize window" onClick={() => closeWindow(target)} />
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
