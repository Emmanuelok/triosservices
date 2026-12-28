'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Shortlist } from './use-shortlist';
import { ArrowUpRight, ArrowRight, Plus, Check, MapPin, Phone, ChevronDown, Snowflake, CalendarDays } from 'lucide-react';
import { AREAS, SERVICES, CONTACT, SEASON } from '@/lib/catalog';
import { servicePath } from '@/lib/service-finder';
import { PublicFAQ } from './public-care-tools';
import { CinematicHero } from './cinematic-hero';

const features = [
  {id:'snow', title:'Snow clearing', image:'/scenes/snow.webp', text:'Driveways, walkways and ice control.'},
  {id:'lawn', title:'Lawn care', image:'/scenes/lawn.webp', text:'Mowing, edging and path cleanup.'},
  {id:'fall', title:'Fall cleanup', image:'/scenes/autumn.webp', text:'Leaf collection and garden cleanup.'},
  {id:'moving', title:'Moving services', image:'/moving-hero.webp', text:'From loading help to a full move.'},
];

function QuickQuote({shortlist}:{shortlist: Shortlist}) {
  const {selected, area, setArea, toggle, href} = shortlist;
  const options = SERVICES.filter(s => !selected.includes(s.id));
  return <section className="t-width t-section" id="care-for-every-season" aria-labelledby="find-heading">
    <div className="t-section-head">
      <div><div className="t-label">Our services</div><h2 id="find-heading">Care for every season.</h2></div>
      <Link className="t-link" href="/services" prefetch={false}>View all {SERVICES.length} services <ArrowUpRight size={18}/></Link>
    </div>
    <div className="t-cards">{features.map(f => {
      const added = selected.includes(f.id);
      return <article key={f.id} className="reel-card">
        <a href={servicePath(f.id)}>
          <Image fill sizes="(max-width: 1030px) 56vw, (max-width: 1700px) 32vw, 530px" src={f.image} alt=""/>
          <span className="reel-arrow"><ArrowUpRight size={21}/></span>
          <h3>{f.title}</h3>
        </a>
        <p>{f.text}</p>
        <button type="button" aria-label={(added ? 'Remove ' : 'Add ') + f.title + (added ? ' from quote' : ' to quote')} aria-pressed={added} onClick={()=>toggle(f.id)}>
          {added ? <Check size={17}/> : <Plus size={17}/>}{added ? 'Added to quote' : 'Add to quote'}
        </button>
      </article>;
    })}</div>
    <div className="t-composer">
      <div className="t-composer-row">
        <div><h3>Build your quote</h3><p role="status">{selected.length ? selected.length + (selected.length === 1 ? ' service selected' : ' services selected') : 'Combine services in one request.'}</p></div>
        <label><span className="sr-only">Add a service</span><Plus size={19}/><select value="" disabled={!options.length} onChange={e => {if (e.target.value) toggle(e.target.value);}}>
          <option value="" disabled>{options.length ? 'Add a service' : 'All services selected'}</option>{options.map(s => <option value={s.id} key={s.id}>{s.name}</option>)}
        </select><ChevronDown size={17}/></label>
        <label><span className="sr-only">Choose your community</span><MapPin size={19}/><select value={area} onChange={e=>setArea(e.target.value)}>
          <option value="">Your community</option>{AREAS.map(a => <option key={a}>{a}</option>)}
        </select><ChevronDown size={17}/></label>
        <a className="t-btn" href={href}>Continue <ArrowRight size={18}/></a>
      </div>
      {selected.length > 0 && <div className="t-picks">{selected.map(id => {
        const s = SERVICES.find(item=>item.id === id)!;
        return <button key={id} type="button" aria-label={'Remove '+s.name} onClick={()=>toggle(id)}>{s.name} <span aria-hidden="true">×</span></button>;
      })}</div>}
    </div>
  </section>;
}

export function Home({shortlist}: {shortlist: Shortlist}) {
  return <div className="t-home">
    <CinematicHero quote={shortlist.href}/>
    <div className="reel-discovery"><QuickQuote shortlist={shortlist}/></div>
    <section className="t-winter">
      <Image unoptimized width={1672} height={941} src="/winter-hero.webp" loading="lazy" alt="A snow-covered home and driveway"/>
      <div className="t-winter-copy">
        <div className="t-label"><Snowflake size={19}/> Winter care</div>
        <h2>Snow clearing<br/>from <em>$599</em></h2>
        <p>The starting price covers one single driveway for the season. Compare driveway sizes, add salting or ask about walkway clearing.</p>
        <p className="t-dates"><CalendarDays size={19}/> {SEASON}</p>
        <a href="/plans#winter-estimate" className="t-btn t-lime">Estimate winter care <ArrowRight size={19}/></a>
      </div>
    </section>
    <section className="t-width t-section t-process">
      <div className="t-section-head"><div><div className="t-label">How it works</div><h2>From quote to visit</h2></div>
        <a className="t-link" href="/planner">Try the care planner <ArrowUpRight size={18}/></a>
      </div>
      <ol>{[
        ['Choose the work', 'Pick one service or combine several. Add your location, timing and any access details the crew should know.'],
        ['Ask for a quote', 'Review your details and send them by email, or call us. We’ll check your address and route availability.'],
        ['Confirm the details', 'Review the written price, timing and payment terms with Trios before you agree to the work.'],
      ].map(([title,copy],i)=><li key={title}><span>0{i+1}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol>
    </section>
    <div className="t-home-faq public-upgrade"><div className="t-width">
      <PublicFAQ title="Common questions" />
      <div className="t-talk"><Phone size={23}/><span>Prefer to talk it through?</span><a href={'tel:'+CONTACT.tel}>{CONTACT.phone}</a></div>
    </div></div>
  </div>;
}
