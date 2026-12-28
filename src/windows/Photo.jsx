import { WindowControls } from '#components'
import { gallery } from '#constants'
import WindowWrapper from '#hoc/WindowWrapper'
import useWindowStore from '#store/window'
import { Mail } from 'lucide-react'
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
        <h2>Gallery</h2>

        <a className='icon' href={gmailComposeUrl} target='_blank' rel='noopener noreferrer' aria-label='Compose email'>
          <Mail aria-hidden="true" />
        </a>
      </div>

      <div className="gallery">
        <p className="eyebrow gallery-caption">All photos · {gallery.length}</p>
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
                <img src={img} alt={`Gallery photo ${id}`} />
              </li>
            ))
          }
        </ul>
      </div>
    </>
  )
}

const PhotoWindow = WindowWrapper(Photo, 'photos')

export default PhotoWindow
