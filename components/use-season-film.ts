'use client';

import { useEffect, useRef, useState } from 'react';
import { chapters, filmPosition, reel } from '@/lib/season-film';

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };
type Playback = {
  toggle: () => void;
  seek: (index: number) => void;
  cover: (open: boolean) => void;
};

/** A motion preference is checked before either movie is requested. A pause
 * belongs to the visitor and survives scrolling, tab changes and the film viewer. */
export function useSeasonFilm() {
  const player = useRef<HTMLVideoElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const controls = useRef<Playback | null>(null);
  const [chapter,setChapter] = useState(0);
  const [playing,setPlaying] = useState(false);
  const [unavailable,setUnavailable] = useState(false);

  useEffect(() => {
    const video = player.current;
    const timeline = rail.current;
    if (!video || !timeline) return;
    const bars = Array.from(timeline.querySelectorAll<HTMLElement>('[data-progress]'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const portrait = matchMedia('(max-aspect-ratio: 4/5)');
    const connection = (navigator as Navigator & {connection?: Connection}).connection;
    const motionAllowed = () => !reduced.matches && !connection?.saveData;
    const source = () => connection?.effectiveType?.includes('2g') || connection?.saveData
      ? reel.light : portrait.matches ? reel.tall : reel.wide;
    let preference: boolean | null = null;
    let active = -1;
    let scheduled = 0;
    let attempt = 0;
    let pending = false;
    let alive = true;
    let viewerOpen = false;
    let failed = false;
    let jump: number | null = null;
    const bounds = video.getBoundingClientRect();
    let visible = bounds.top < innerHeight && bounds.bottom > 0;
    const canPlay = () => alive && !viewerOpen && !document.hidden && visible && (preference ?? motionAllowed());

    // The clock comes from the movie. Buffering, pausing or looping can never
    // desynchronise a separate CSS timer. Only a change of chapter rerenders.
    function paint() {
      if (!alive || !video) return;
      const {index,fraction} = filmPosition(video.currentTime);
      if (active !== index) {
        active = index;
        setChapter(index);
        bars.forEach((bar,i) => { bar.style.transform = i < index ? 'scaleX(1)' : 'scaleX(0)'; });
      }
      if (bars[index]) bars[index].style.transform = 'scaleX(' + fraction + ')';
    }
    function tick() {
      paint();
      if (alive && !video!.paused && canPlay()) scheduled = requestAnimationFrame(tick);
    }
    function reveal() {
      if (!alive || !video || video.readyState < 2) return;
      video.dataset.ready = 'true';
      paint();
    }
    function begin() {
      if (!canPlay()) { video!.pause(); return; }
      reveal();
      cancelAnimationFrame(scheduled);
      tick();
      setPlaying(true);
    }
    function stop() {
      cancelAnimationFrame(scheduled);
      if (alive) setPlaying(false);
    }
    function fail() {
      if (!alive || !video?.getAttribute('src')) return;
      ++attempt;
      pending = false;
      preference = false;
      failed = true;
      delete video.dataset.ready;
      stop();
      setUnavailable(true);
    }
    function position() {
      if (jump === null || !video || video.readyState < 1) return;
      video.currentTime = jump;
      jump = null;
      paint();
    }
    function loadFilm() {
      if (!video || (video.getAttribute('src') && !failed)) return;
      setUnavailable(false);
      failed = false;
      video.muted = true;
      video.defaultMuted = true;
      video.src = source();
      video.load();
    }
    function reconcile() {
      if (!video || !alive) return;
      if (!canPlay()) {
        ++attempt;
        pending = false;
        video.pause();
        stop();
        return;
      }
      loadFilm();
      if (pending || !video.paused) return;
      const id = ++attempt;
      pending = true;
      void video.play().then(() => {
        if (alive && id === attempt) pending = false;
      },() => {
        if (!alive || id !== attempt) return;
        pending = false;
        preference = false;
        if (video.error) fail();
        else stop(); // The browser may require a tap to start playback.
      });
    }
    function reframe() {
      // A turn of the phone keeps both the playhead and an explicit pause.
      if (!video || !video.getAttribute('src') || failed || source() === video.getAttribute('src')) return;
      ++attempt;
      pending = false;
      jump = jump ?? video.currentTime;
      video.pause();
      video.preload = 'auto';
      video.src = source();
      video.load();
      reconcile();
    }
    function preferencesChanged() {
      if (!motionAllowed()) {
        if (preference !== false) preference = null;
        reconcile();
        if (video?.getAttribute('src')) {
          video.preload = 'none';
          video.removeAttribute('src');
          delete video.dataset.ready;
          video.load();
          jump = null;
          paint();
        }
      } else reconcile();
    }
    controls.current = {
      toggle() {
        preference = video.paused && !pending;
        reconcile();
      },
      seek(index) {
        // Paused visitors can inspect a scene without restarting the film.
        jump = (chapters[index].frame + 0.5) / reel.fps;
        if (!canPlay()) preference = false;
        video.preload = 'auto';
        loadFilm();
        position();
        reconcile();
      },
      cover(open) { viewerOpen = open; reconcile(); },
    };
    video.addEventListener('loadedmetadata',position);
    video.addEventListener('playing',begin);
    video.addEventListener('seeked',reveal);
    video.addEventListener('pause',stop);
    video.addEventListener('error',fail);
    portrait.addEventListener('change',reframe);
    reduced.addEventListener('change',preferencesChanged);
    connection?.addEventListener('change',preferencesChanged);
    document.addEventListener('visibilitychange',reconcile);
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      reconcile();
    }) : null;
    observer?.observe(video);
    reconcile();
    return () => {
      alive = false;
      ++attempt;
      controls.current = null;
      observer?.disconnect();
      video.removeEventListener('loadedmetadata',position);
      video.removeEventListener('playing',begin);
      video.removeEventListener('seeked',reveal);
      video.removeEventListener('pause',stop);
      video.removeEventListener('error',fail);
      portrait.removeEventListener('change',reframe);
      reduced.removeEventListener('change',preferencesChanged);
      connection?.removeEventListener('change',preferencesChanged);
      document.removeEventListener('visibilitychange',reconcile);
      cancelAnimationFrame(scheduled);
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  },[]);

  return {player, rail, controls, playing, chapter, unavailable};
}
