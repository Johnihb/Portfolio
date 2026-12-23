import { WindowControls } from '#components'
import { gallery, photosLinks } from '#constants'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import { Mail, Search } from 'lucide-react'
import React from 'react'

const Photo = () => {
  const { openWindow } = useWindowStore()
  const email = "keshwor12@gmail.com";
  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}`;

  const handleOpenImage = (id, img) => {
    openWindow('imgfile', {
      id,
      name: "Gallery image",
      icon: '/images/image.png',
      kind: false,
      fileType: 'img',
      imageUrl: img,
    });
  };

  return (
    <>
      <div id='window-header'>
        <WindowControls target='photos' />

        <div className="w-full flex justify-end items-center gap-3">
          <button type='button' className='icon' aria-label='Compose email' onClick={() => window.open(gmailComposeUrl, '_blank')}>
            <Mail />
          </button>
          <Search className='icon' aria-hidden="true" />
        </div>
      </div>

      <div className="flex w-full">
        <div className="sidebar">
          <h1>Photos</h1>

          <ul>
            {photosLinks.map(({ id, icon, title }, index) => (
              <li key={id} aria-current={index === 0 ? 'true' : undefined}>
                <img src={icon} alt="" />
                <p>{title}</p>
              </li>
            ))}
          </ul>
        </div>


        <div className="gallery">
          <ul>
            {
              gallery.map(({ id, img }) => (
                <li key={id}
                  onClick={() => handleOpenImage(id, img)}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open gallery image ${id}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenImage(id, img);
                    }
                  }}>
                  <img src={img} alt={`Gallery image ${id}`} />
                </li>
              ))
            }
          </ul>
        </div>






      </div>
    </>
  )
}

const PhotoWindow = WindowWrapper(Photo, 'photos')

export default PhotoWindow
