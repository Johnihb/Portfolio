import { WindowControls } from "#components";
import { locations } from "#constants";
import WindowWrapper from "#hoc/WindowWrapper";
import useLocationStore from "#store/location";
import useWindowStore from "#store/window";
import clsx from "clsx";
import { Search } from "lucide-react";

const Finder = () => {
  const { openWindow } = useWindowStore()
  const { activeLocation, setActiveLocation } = useLocationStore();


  const openItem = item => {
    // TODO : update the project update this WORK_LOCATION variable under constraints
    if (item.fileType === "pdf") return openWindow("resume")

    if (item.kind === "folder") return setActiveLocation(item)

    if (['fig', 'url'].includes(item.fileType) && item.href) {
      return window.open(item.href, '_blank')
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

        <Search className="icon" aria-hidden="true" />
      </div>

      <div className="flex h-full">
        <div className="sidebar">
          {renderList("Favorites", Object.values(locations))}

          {renderList("My Projects", locations.work.children)}
        </div>


        <ul className="content">
          {
            (activeLocation?.children || []).map((item) => (
              <li key={item.id}
                role="button"
                tabIndex={0}
                className={item.position}
                onClick={() => openItem(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openItem(item)
                  }
                }}>
                <img src={item.icon} alt="" />
                <p>{item.name}</p>
              </li>
            ))
          }
        </ul>
      </div>
    </>
  );
};

const FinderWindow = WindowWrapper(Finder, "finder");

export default FinderWindow;