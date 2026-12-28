'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { AREAS } from '@/lib/catalog';
import { cleanSelection, quoteURL } from '@/lib/service-finder';

export type Shortlist = ReturnType<typeof useShortlist>;
const key = 'trios-shortlist';
const empty = {selected: [] as string[], area: ''};
let current = empty;
const listeners = new Set<() => void>();

// Only catalogue IDs and a community can travel between browse pages.
// Contact details and property notes belong to the scoped booking draft.
function save(next: typeof empty) {
  current = next;
  try {
    if (!next.selected.length && !next.area) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key,JSON.stringify({ids:next.selected,area:next.area,until:Date.now()+86400000}));
  } catch { /* The link works even if storage is blocked. */ }
  listeners.forEach(listener => listener());
}

function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
    current = saved?.until > Date.now() ?
      {selected:cleanSelection(saved.ids), area:AREAS.includes(saved.area) ? saved.area : ''} : empty;
    listeners.forEach(listener => listener());
  } catch { /* Continue in memory. */ }
}

function subscribe(listener: () => void) {
  const reset = () => save(empty);
  listeners.add(listener);
  if (listeners.size === 1) restore();
  window.addEventListener('trios:signout', reset);
  window.addEventListener('pageshow', restore);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('trios:signout', reset);
    window.removeEventListener('pageshow', restore);
  };
}

export function useShortlist(page: string) {
  const {selected,area} = useSyncExternalStore(subscribe, () => current, () => empty);
  useEffect(() => { if (page === 'book') save(empty); },[page]);
  return {
    selected, area,
    setArea: (area:string) => save({...current, area}),
    toggle: (id:string) => save({...current,selected:current.selected.includes(id)
      ? current.selected.filter(value=>value!==id) : [...current.selected,id]}),
    clearSelection: () => save({...current,selected:[]}),
    href: page === 'book' ? '#main-content' : quoteURL(selected,area)
  };
}
