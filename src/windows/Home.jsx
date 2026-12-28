import { locations } from '#constants'
import useLocationStore from '#store/location'
import useWindowStore from '#store/window'
import { useGSAP } from '@gsap/react'
import { clsx } from 'clsx'
import { Draggable } from 'gsap/Draggable'
import React, { useRef } from 'react'


const projects = locations.work?.children ?? []


const Home = () => {
  const {setActiveLocation} = useLocationStore()
  const {openWindow} = useWindowStore()
  const listRef = useRef(null)


  const handleOpenProjectFinder = project=>{
    setActiveLocation(project)
    openWindow( 'finder')
  }


  useGSAP(()=>{
    if (!listRef.current) return
    Draggable.create(listRef.current.querySelectorAll('.folder'), {
      onClick: function() {
        const projectId = this.target.dataset.projectId;
        const project = projects.find(p => p.id === parseInt(projectId));
        if (project) {
          handleOpenProjectFinder(project);
        }
      },
      minimumMovement: 5
    });
  },[])
  return (
    <section id='home'>
      <ul ref={listRef}>
        {
          projects.map((project)=>(
            <li key={project.id}
             className={clsx("folder" , project.windowPosition)}
             data-project-id={project.id}
             tabIndex={0}
             role="button"
             aria-label={`Open ${project.name} project`}
             onKeyDown={(e) => {
               if (e.key === 'Enter' || e.key === ' ') {
                 e.preventDefault();
                 handleOpenProjectFinder(project);
               }
             }}>
             <img src={project.icon} alt="" />
             <p>{project.name}</p>
            </li>
          ))
        }
      </ul>
    </section>
  )
}

export default Home
