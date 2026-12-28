'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ArrowRight, ArrowLeft, MapPin, Play, Snowflake, Leaf, Wind, Truck, X } from 'lucide-react';

const chapters = [
  {
    label: 'Snow clearing', short: 'Snow', icon: Snowflake, image: '/scenes/snow.webp', focal: '80%',
    heading: 'Property care,', emphasis: 'all year round.',
    copy: 'Snow clearing, lawn care, seasonal cleanups and moving help for homes in St. John’s and nearby communities.',
    action: 'Get a quote', url: '/book?service=snow',
  },
  {
    label: 'Lawn care', short: 'Lawn', icon: Leaf, image: '/scenes/lawn.webp', focal: '70%',
    heading: 'A fresh cut,', emphasis: 'on your terms.',
    copy: 'Choose weekly or fortnightly mowing, add edging or garden care, and leave the clippings to us.',
    action: 'Plan lawn care', url: '/book?plan=lawn',
  },
  {
    label: 'Seasonal cleanup', short: 'Cleanup', icon: Wind, image: '/scenes/autumn.webp', focal: '73%',
    heading: 'A tidy yard,', emphasis: 'spring to fall.',
    copy: 'From the first rake after winter to the last leaves of fall, choose the outdoor jobs you need help with.',
    action: 'Explore cleanups', url: '/services?group=cleanup',
  },
  {
    label: 'Moving', short: 'Moving', icon: Truck, image: '/moving-hero.webp', focal: '68%',
    heading: 'A new place,', emphasis: 'a little help.',
    copy: 'Find the right level of support for your move, from an extra pair of hands to help packing and settling in.',
    action: 'Plan my move', url: '/moving',
  },
];

function Film() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  return <>
    <button className="t-play" type="button" aria-haspopup="dialog" onClick={() => {
      setOpen(true); setFailed(false); dialog.current?.showModal();
    }}>
      <span><Play size={16} fill="currentColor" aria-hidden="true" /></span>Watch film
    </button>
    <dialog className="t-film" ref={dialog} aria-label="A year with Trios" onClose={() => setOpen(false)}
      onClick={e => {if (e.target === e.currentTarget) dialog.current?.close();}}>
      <div className="t-film-head">A year with Trios
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close film"><X size={22}/></button>
      </div>
      {open && (failed ? <div className="t-film-error">This browser couldn’t play the film. <a href="/films/trios-seasons-v1.mp4">Open video file</a></div> :
        <video autoPlay muted playsInline controls aria-label="Silent film showing seasonal work at home" aria-describedby="film-description" onError={() => setFailed(true)}>
          <source media="(max-width: 700px)" src="/films/trios-seasons-mobile-v1.mp4" type="video/mp4"/>
          <source src="/films/trios-seasons-v1.mp4" type="video/mp4"/>
        </video>)}
      <p id="film-description" className="sr-only">A driveway is cleared after snowfall. In the warmer months a lawn is cut and a patio is tidied. Boxes are prepared for a move.</p>
    </dialog>
  </>;
}

export function CinematicHero({quote}: {quote:string}) {
  const [index, select] = useState(0);
  const start = useRef<{x:number; y:number} | null>(null);
  const slide = chapters[index];
  const change = (direction: number) => select(i => (i + direction + chapters.length) % chapters.length);
  return <section className={'coast-hero scene-' + index} aria-label="Featured services" aria-roledescription="carousel"
    onTouchStart={e => { const touch = e.touches[0]; start.current = e.touches.length === 1 && !(e.target as Element).closest('dialog,button,a') ? {x:touch.clientX, y:touch.clientY} : null; }}
    onTouchEnd={e => { if (!start.current) return; const point = e.changedTouches[0]; const dx = point.clientX - start.current.x;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(point.clientY-start.current.y)*1.6) change(dx < 0 ? 1 : -1);
      start.current = null;
    }}>
    <div className="coast-media" aria-hidden="true" key={slide.image}>
      <Image fill unoptimized loading="eager" src={slide.image} fetchPriority="high" alt="" style={{objectPosition:slide.focal + ' center'}} onError={e => {
        if(!e.currentTarget.src.endsWith('/films/trios-seasons-poster-v1.webp')) e.currentTarget.src = '/films/trios-seasons-poster-v1.webp';
      }}/>
      {index === 0 && <div className="coast-flurries"/>}
    </div>
    <div className="t-width coast-stage">
      <div className="coast-body">
        <a className="coast-location" href="/areas"><MapPin size={17} strokeWidth={2.3}/> St. John’s, Newfoundland &amp; Labrador</a>
        <div aria-live="polite" aria-atomic="true" className="coast-script">
          <div key={index}><h1>{slide.heading}<br/><em>{slide.emphasis}</em></h1>
          <p>{slide.copy}</p></div>
        </div>
        <div className="coast-ctas">
          <a className="t-btn t-lime" href={index === 0 && quote !== '/book' ? quote : slide.url}>{slide.action} <ArrowRight size={20}/></a>
          <Film/>
        </div>
      </div>
      <div className="coast-controls">
        <div className="coast-choices" role="group" aria-label="Choose a featured service">
          {chapters.map(({label,short,icon:Icon},i) => <button type="button" key={label} aria-pressed={index === i} onClick={()=>select(i)} aria-label={label}>
            <Icon size={21} strokeWidth={1.8} aria-hidden="true"/><span>{label}</span><span>{short}</span>
          </button>)}
        </div>
        <div className="coast-reel">
          <span className="coast-count" aria-hidden="true">0{index+1} <i/> <b>0{chapters.length}</b></span>
          <button type="button" aria-label="Previous service" onClick={() => change(-1)}><ArrowLeft size={21}/></button>
          <button type="button" aria-label="Next service" onClick={() => change(1)}><ArrowRight size={21}/></button>
        </div>
      </div>
    </div>
  </section>;
}
