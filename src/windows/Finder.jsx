import { WindowControls } from "#components";
import { locations } from "#constants";
import WindowWrapper from "#hoc/WindowWrapper";
import useLocationStore from "#store/location";
import useWindowStore from "#store/window";
import clsx from "clsx";
import { useState } from "react";

const Finder = () => {
  const { openWindow } = useWindowStore()
  const { activeLocation, setActiveLocation } = useLocationStore();
  const [selection, setSelection] = useState({ location: null, id: null })

  const selectItem = (item) => setSelection({ location: activeLocation, id: item.id })


  const openItem = item => {
    if (item.fileType === "pdf") return openWindow("resume")

    if (item.kind === "folder") return setActiveLocation(item)

    if (['fig', 'url'].includes(item.fileType) && item.href) {
      return window.open(item.href, '_blank', 'noopener,noreferrer')
    }
    openWindow(`${item.fileType}${item.kind}`, item)
  }


  const renderList = (name, items) => (
    <div className="">
      <h3>{name}</h3>

      <ul>
        {items.map((item) => (
          <li
            key={item.id}
            role="button"
            tabIndex={0}
            aria-current={item.id === activeLocation.id ? 'true' : undefined}
            onClick={() => setActiveLocation(item)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setActiveLocation(item)
              }
            }}
            className={clsx(
              item.id === activeLocation.id ? "active" : "not-active",
            )}
          >
            <img src={item.icon} alt="" className="w-4" />

            <p className="text-sm font-medium truncate"> {item.name}</p>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <div className="" id="window-header">
        <WindowControls target={"finder"} />
        <h2>{activeLocation?.name}</h2>
      </div>

      <div className="finder-main">
        <div className="sidebar">
          {renderList("Favorites", Object.values(locations))}

          {renderList("My Projects", locations.work.children)}
        </div>


        <ul className="content">
          {
            (activeLocation?.children || []).map((item) => {
              const isSelected = selection.location === activeLocation && selection.id === item.id
              return (
              <li key={item.id}
                role="button"
                tabIndex={0}
                aria-selected={isSelected}
                aria-label={item.name}
                className={isSelected ? 'is-selected' : undefined}
                onClick={() => selectItem(item)}
                onDoubleClick={() => openItem(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    openItem(item)
                  } else if (e.key === ' ') {
                    e.preventDefault()
                    selectItem(item)
                  }
                }}>
                <img src={item.icon} alt="" />
                <p>{item.name}</p>
              </li>
              )
            })
          }
        </ul>
      </div>
    </>
  );
};

const FinderWindow = WindowWrapper(Finder, "finder");

export default FinderWindow;
