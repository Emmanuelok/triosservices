'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Shortlist } from './use-shortlist';
import { ArrowUpRight, ArrowRight, Plus, Check, MapPin, Phone, ChevronDown, Snowflake, CalendarDays } from 'lucide-react';
import { AREAS, SERVICES, CONTACT, SEASON } from '@/lib/catalog';
import { servicePath } from '@/lib/service-finder';
import { ServiceIcon } from './shared';
import { PublicFAQ } from './public-care-tools';
import { CinematicHero } from './cinematic-hero';

const features = [
  {id:'snow', title:'Snow clearing', image:'/winter-hero.webp', text:'Driveways, walkways and ice control.'},
  {id:'lawn', title:'Lawn care', image:'/summer-lawn.webp', text:'Mowing, edging and path cleanup.'},
  {id:'fall', title:'Fall cleanup', image:'/scenes/autumn.webp', text:'Leaf collection and garden cleanup.'},
  {id:'moving', title:'Moving services', image:'/moving-hero.webp', text:'From loading help to a full move.'},
];

function QuickQuote({shortlist}:{shortlist: Shortlist}) {
  const {selected, area, setArea, toggle, href} = shortlist;
  const options = SERVICES.filter(s => !selected.includes(s.id));
  return <section className="t-width t-section" id="care-for-every-season" aria-labelledby="find-heading">
    <div className="t-section-head">
      <div><div className="t-label">Our services</div><h2 id="find-heading">How can we help?</h2></div>
      <Link className="t-link" href="/services" prefetch={false}>View all {SERVICES.length} services <ArrowUpRight size={18}/></Link>
    </div>
    <div className="t-cards">{features.map(f => {
      const added = selected.includes(f.id);
      const item = SERVICES.find(s => s.id === f.id)!;
      return <article key={f.id} className="t-card">
        <a href={servicePath(f.id)}>
          <div className="t-card-photo"><Image fill sizes="(max-width: 1030px) 45vw, (max-width: 1700px) 21vw, 360px" src={f.image} alt=""/>
            <span><ServiceIcon name={item.icon} size={24}/></span>
          </div>
          <h3>{f.title}<ArrowUpRight size={22}/></h3>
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
    <QuickQuote shortlist={shortlist}/>
    <section className="t-winter">
      <Image unoptimized width={1920} height={1080} src="/films/trios-seasons-poster-v1.webp" loading="lazy" alt="A snowblower clearing a driveway near the coast"/>
      <div className="t-winter-copy">
        <div className="t-label"><Snowflake size={19}/> Winter care</div>
        <h2>Start with your<br/><em>driveway.</em></h2>
        <p>Seasonal snow clearing starts at $599 for a single driveway. Compare sizes and add salting or walkways for assessment.</p>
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
