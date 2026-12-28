'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight, MapPin, Maximize, Pause, Play, X } from 'lucide-react';
import { chapters, reel } from '@/lib/season-film';
import { useSeasonFilm } from './use-season-film';

export function CinematicHero({quote}: {quote:string}) {
  const {player, rail, controls, playing, chapter, unavailable} = useSeasonFilm();
  const viewer = useRef<HTMLDialogElement>(null);
  const [expanded,setExpanded] = useState(false);
  const [error,setError] = useState(false);
  const toggleLabel = playing ? 'Pause film' : unavailable ? 'Retry film' : 'Play film';
  return <section className="avalon" aria-labelledby="avalon-title">
    <div className="avalon-picture" aria-hidden="true">
      <Image loading="eager" fetchPriority="high" unoptimized fill src={reel.poster} alt=""/>
      <video ref={player} id="trios-reel" muted loop playsInline disablePictureInPicture preload="none" tabIndex={-1}/>
    </div>
    <div className="t-width avalon-frame">
      <div className="avalon-text">
        <a href="/areas" className="avalon-place">
          <MapPin size={16} aria-hidden="true"/>St. John’s, Newfoundland &amp; Labrador
        </a>
        <h1 id="avalon-title">Life moves.<br/><span>We take care<span className="avalon-stop">.</span></span></h1>
        <p>Snow clearing, lawn care, seasonal cleanups and moving help for your home.</p>
        <div className="avalon-actions">
          <a className="t-btn t-lime" href={quote}>Get a quote <ArrowUpRight size={21}/></a>
          <a href="#care-for-every-season">Explore services <ArrowDown size={18}/></a>
        </div>
      </div>
      <div className="avalon-player" role="group" aria-label="Seasonal film controls">
        <button type="button" aria-label={toggleLabel} title={toggleLabel} aria-controls="trios-reel"
          className="avalon-round" onClick={()=>controls.current?.toggle()}>
          {playing ? <Pause size={17} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}
        </button>
        <div className="avalon-chapters" ref={rail} role="group" aria-label="Jump to a scene">
          {chapters.map(({label},i)=><button type="button" key={label} aria-controls="trios-reel"
            aria-label={'Show ' + label.toLowerCase() + ' scene'} title={label} aria-current={i === chapter ? 'step' : undefined}
            onClick={()=>controls.current?.seek(i)}>
            <span className="avalon-track"><i data-progress=""/></span>
            <span className="avalon-scene"><span>0{i+1}</span>{label}</span>
          </button>)}
          <span className="avalon-now" aria-hidden="true">{unavailable ? 'Film unavailable' : chapters[chapter].label}</span>
        </div>
        <button type="button" className="avalon-round" aria-haspopup="dialog" aria-label="Watch full film" title="Watch full film"
          onClick={()=>{
            viewer.current?.showModal();
            controls.current?.cover(true);
            setError(false);
            setExpanded(true);
          }}><Maximize size={19}/></button>
        {unavailable && <span className="sr-only" role="status">The film could not load. Retry or explore the services below.</span>}
      </div>
    </div>
    <dialog ref={viewer} className="avalon-viewer" aria-label="A year with Trios"
      onClick={event=>{if(event.target===event.currentTarget) viewer.current?.close();}}
      onClose={()=>{ setExpanded(false); controls.current?.cover(false); }}>
      <button type="button" className="avalon-round" aria-label="Close film" onClick={()=>viewer.current?.close()}><X size={22}/></button>
      {expanded && (error
        ? <p role="alert">We couldn’t load the full film. <a href="/films/trios-seasons-v1.mp4">View the smaller version</a></p>
        : <video muted playsInline autoPlay controls src={reel.wide} onError={()=>setError(true)} aria-label="A year with Trios, silent film" aria-describedby="avalon-transcript"/>)}
      <p id="avalon-transcript" className="sr-only">Snow is cleared from a coastal driveway. A lawn is mowed, leaves are swept up and a window is washed. Movers wrap furniture and carry a box through a front door.</p>
    </dialog>
  </section>;
}
