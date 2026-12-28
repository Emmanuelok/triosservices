'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, Phone, Search, UserRound } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Brand } from './brand';
import { CONTACT, SERVICES } from '@/lib/catalog';
import { groups, findServices, servicePath } from '@/lib/service-finder';
import { ServiceIcon } from './shared';

const links = [
  ['Moving', '/moving'], ['Seasonal plans','/plans'], ['Care planner', '/planner'],
  ['Service areas', '/areas'], ['Contact', '/contact'],
];

function ServiceMenu({ current }: { current: boolean }) {
  const root = useRef<HTMLDetailsElement>(null);
  const [query, setQuery] = useState('');
  const found = findServices(query);
  useEffect(() => {
    function close(event: Event) {
      if (root.current?.open && !root.current.contains(event.target as Node)) root.current.open = false;
    }
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
    };
  }, []);
  return <details ref={root} className="t-menu" onKeyDown={event => {
    if (event.key === 'Escape' && root.current?.open) {
      root.current.open = false;
      root.current.querySelector('summary')?.focus();
    }
  }}>
    <summary className={current ? 't-current' : ''}>Services <ChevronDown size={15} /></summary>
    <div className="t-dropdown">
      <div className="t-menu-head">
        <form action="/services" role="search"><Search size={19} /><input name="q" value={query} onChange={e => setQuery(e.target.value)} type="search" placeholder="Search services" aria-label="Search all services" maxLength={80} /></form>
        <Link href="/services" prefetch={false} onClick={()=>{if(root.current)root.current.open=false;}}>All {SERVICES.length} services <ArrowRight size={17} /></Link>
      </div>
      {query.trim() ? <div className="t-menu-list">
        {found.map(s => <a href={servicePath(s.id)} key={s.id}><ServiceIcon name={s.icon} size={20}/>{s.name}</a>)}
        {!found.length && <p role="status">No match. Try “snow”, “mowing” or “moving”.</p>}
      </div> : <div className="t-menu-list">{groups.map(g =>
        <a key={g.id} href={g.id === 'move' ? '/moving' : '/services?group=' + g.id}>
          <ServiceIcon name={g.icon} size={23}/>{g.label}
        </a>)}</div>}
      <div className="t-menu-foot"><a href="/plans#winter-estimate">Estimate winter care <ArrowUpRight size={16}/></a><a href="/planner">Build a care plan <ArrowUpRight size={16}/></a></div>
    </div>
  </details>;
}

export function CoastalNav({page, accounts, quote}: {page: string; accounts: boolean; quote:string}) {
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = header.current;
    if (page !== 'home' || !element) return;
    const paint = () => element.toggleAttribute('data-scrolled', window.scrollY > 22);
    paint();
    window.addEventListener('scroll', paint, {passive:true});
    return () => window.removeEventListener('scroll',paint);
  },[page]);
  const active = page === 'service' ? '/services' : '/' + page;
  const navLink = ([label, url]: string[]) => <a key={url} aria-current={active === url ? 'page' : undefined} href={url}>{label}</a>;
  return <header ref={header} className="t-header">
    <div className="t-width t-nav">
      <Brand/>
      <nav aria-label="Main navigation"><ServiceMenu current={active === '/services'}/>{links.map(navLink)}</nav>
      <div className="t-actions">
        {page==='book' && !accounts ? null : accounts ? <a className="t-phone" aria-label="My property" href="/portal"><UserRound size={19}/><span>My property</span></a> :
          <a className="t-phone" href={'tel:' + CONTACT.tel} aria-label={'Call Trios ' + CONTACT.phone}><Phone size={18}/><span>(709) 470-0727</span></a>}
        {page==='book' ? <a className="t-btn t-nav-quote" href={'tel:'+CONTACT.tel}>Call Trios <Phone size={16}/></a> : <a className="t-btn t-nav-quote" href={quote}>Get a quote <ArrowUpRight size={18}/></a>}
        <Sheet><SheetTrigger asChild><button className="t-hamburger" type="button" aria-label="Open menu"><Menu size={25}/></button></SheetTrigger>
          <SheetContent className="trios-mobile-drawer t-drawer" aria-describedby={undefined}>
            <SheetTitle className="t-drawer-title">Explore Trios</SheetTitle>
            <nav className="mobile-links" aria-label="Mobile navigation">
              {[['All services','/services'],...links, ...(accounts ? [['My property','/portal']] : [])].map(navLink)}
            </nav>
            <div className="t-drawer-bottom">
              {page !== 'book' && <a className="t-btn" href={quote}>Get a quote <ArrowUpRight size={18}/></a>}
              <a href={'tel:'+CONTACT.tel}><Phone size={18}/> {CONTACT.phone}</a>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  </header>;
}
