'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, ChevronRight, ClipboardList, Layers, Leaf, MapPin, Search, SlidersHorizontal, Snowflake, X, Truck } from 'lucide-react';
import { SERVICES, SEASON, snowEstimate, money } from '@/lib/catalog';
import { cleanSelection, findServices, groups, quoteURL, servicePath } from '@/lib/service-finder';
import { ServiceIcon } from './shared';
import { MovingFeatureBand } from './moving-public';
import { PublicFAQ, SeasonalExplorer } from './public-care-tools';

type Service = (typeof SERVICES)[number];
const categories = ['All services', 'Winter', 'Spring', 'Summer', 'Fall', 'Year-round'];
const assessmentIds = ['washing', 'windows', 'gutters', 'hauling', 'moving'];
const prepByService: Record<string, string[]> = {
  snow: ['Approximate driveway length and width', 'Surface type, slope and available snow-storage space', 'Vehicles, gates and the access you need after clearing'],
  lawn: ['Approximate lawn area and gate width', 'Slopes, obstacles and pet access', 'Your preferred weekly or fortnightly routine'],
  spring: ['Areas to rake and garden beds to tidy', 'Approximate amount of loose litter and small branches', 'Where bagged material can be left on your property'],
  fall: ['Leaf coverage and areas needing attention', 'Whether you would like a final lawn cut', 'On-site collection space or a separate disposal request'],
  garden: ['Garden bed dimensions and the work you have in mind', 'Plant and material preferences', 'Water access and the maintenance frequency you need'],
  aeration: ['Lawn size and any known problem areas', 'Locations of irrigation and underground services', 'Whether seed and materials should be included in your quote'],
  hedges: ['Hedge or shrub length and approximate height', 'Desired shape and ground-level access', 'Where clippings can be collected on site'],
  walkways: ['Path length, width and number of steps', 'Surface condition and handrail locations', 'Entrance and garbage-area access priorities'],
  ice: ['The walking or driving surfaces to treat', 'Known drainage and refreezing areas', 'Surface or material sensitivities to review'],
  windrow: ['Driveway entrance width and approach', 'Where cleared snow can be placed', 'Existing plan details and the return visits you need'],
  bins: ['Collection routine and agreed set-out location', 'Bin storage location and access instructions', 'Any steps or obstacles along the route'],
  furniture: ['Photos or a list of items to move', 'Approximate size and any heavy or fragile pieces', 'On-property storage location and clear access'],
  cleaning: ['Rooms, approximate size and preferred frequency', 'Turnover dates and any linen or restocking needs', 'Access arrangements and areas needing extra attention'],
  washing: ['Surface type and approximate cleaning area', 'Water access and nearby plants or delicate surfaces', 'Photos of staining and the surrounding runoff area'],
  windows: ['Number and type of exterior panes', 'Photos showing ground-level access', 'Any fragile frames, screens or obstacles'],
  gutters: ['Photos of the property and gutter access', 'Areas where overflow or blockages were noticed', 'Any previous access limitations or repairs'],
  hauling: ['Material type and estimated volume', 'Photos of the collected yard material', 'Loading access and whether material is already bagged'],
};
const relatedByService: Record<string, string[]> = {
  snow: ['walkways', 'ice', 'bins'], lawn: ['garden', 'aeration', 'hedges'], spring: ['garden', 'aeration', 'lawn'], fall: ['furniture', 'snow', 'hauling'],
  garden: ['lawn', 'hedges', 'spring'], aeration: ['lawn', 'garden'], hedges: ['garden', 'lawn'], walkways: ['snow', 'ice'], ice: ['snow', 'walkways'], windrow: ['snow', 'walkways'],
  bins: ['snow', 'cleaning'], furniture: ['fall', 'spring'], cleaning: ['bins', 'windows'], washing: ['windows', 'garden'], windows: ['washing', 'cleaning'], gutters: ['fall', 'hauling'], hauling: ['fall', 'spring'],
};

function PublicIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return <header className="public-page-heading container"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{children && <p>{children}</p>}</header>;
}

function DiscoveryCard({ service: s, selected, onToggle }: { service: Service; selected: boolean; onToggle: () => void }) {
  const assessment = assessmentIds.includes(s.id);
  return <article className={'public-discovery-card' + (selected ? ' is-selected' : '')}>
    <div className="public-discovery-top"><span className="public-service-icon"><ServiceIcon name={s.icon} size={28} /></span><span className="public-category">{s.category}</span></div>
    <h3><a href={servicePath(s.id)}>{s.name}</a></h3><p>{s.description}</p>
    <div className="public-service-frequency">{assessment ? 'Assessment first' : s.frequency}</div>
    <ul className="public-card-includes">{s.includes.slice(0, 2).map(item => <li key={item}><Check size={18} /><span>{item}</span></li>)}</ul>
    <details className="public-scope"><summary>Scope & exclusions</summary><p>{s.scope}</p></details>
    <div className="public-discovery-bottom"><strong>{s.price}<span>{s.unit}</span></strong><div><button type="button" className={'public-shortlist-button' + (selected ? ' selected' : '')} aria-pressed={selected} onClick={onToggle}>{selected ? <CheckCircle2 size={20} /> : <PlusIcon />}<span>{selected ? 'Selected' : 'Add to plan'}</span></button><a href={servicePath(s.id)} className="public-detail-link" aria-label={'View ' + s.name + ' details'}><ArrowUpRight size={22} /></a></div></div>
  </article>;
}
function PlusIcon() { return <span className="public-plus-icon" aria-hidden="true">+</span>; }

export function PublicServices() {
  const [category, setCategory] = useState('All services');
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [group, setGroup] = useState('');
  const [showComparison, setShowComparison] = useState(false);
  const comparisonRef = useRef<HTMLElement>(null);
  useEffect(() => { if (showComparison && comparisonRef.current) { comparisonRef.current.focus({ preventScroll: true }); comparisonRef.current.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); } }, [showComparison]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const season = params.get('season');
    if (season && categories.includes(season)) setCategory(season);
    setSearch((params.get('q') || '').slice(0,80));
    setGroup(groups.find(g => g.id === params.get('group'))?.id || '');
    try {
      const saved = JSON.parse(sessionStorage.getItem('trios-shortlist') || 'null');
      if (saved?.until > Date.now()) setSelected(cleanSelection(saved.ids));
    } catch { /* Storage is optional. */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      if (!selected.length) sessionStorage.removeItem('trios-shortlist');
      else sessionStorage.setItem('trios-shortlist', JSON.stringify({ids:selected,until:Date.now()+86400000}));
    } catch { /* Keep working in memory. */ }
  }, [loaded,selected]);
  const family = groups.find(g => g.id === group);
  const filtered = findServices(search).filter(s => (!family || family.ids.includes(s.id)) &&
    (category === 'All services' || s.category === category) &&
    (scope === 'all' || (scope === 'assessment' ? assessmentIds.includes(s.id) : !assessmentIds.includes(s.id))));
  function resetFilters() {
    setCategory('All services'); setSearch(''); setGroup(''); setScope('all');
  }
  const selection = SERVICES.filter(s => selected.includes(s.id));
  function toggle(id: string) { setSelected(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]); }
  return <div className="public-upgrade"><PublicIntro eyebrow="Property care &amp; moving" title={family?.label || "Explore our services"}>Compare what’s included, then add the services you need to one quote request.</PublicIntro>
    <div className="container public-discovery-body">{family && <button type="button" className="t-reset-group" onClick={resetFilters}>Show all services <X size={17}/></button>}<div className="public-discovery-toolbar"><label className="public-search"><Search size={23} /><input type="search" aria-label="Search services" maxLength={80} placeholder="Try grass cutting, snow removal or movers" value={search} onChange={e => setSearch(e.target.value)} /></label><label className="public-filter-select"><SlidersHorizontal size={21} /><span className="public-sr-only">Service type</span><select aria-label="Service type" value={scope} onChange={e => setScope(e.target.value)}><option value="all">All service types</option><option value="routine">Routine property care</option><option value="assessment">Assessment services</option></select></label></div><div className="public-filter-chips" aria-label="Filter by season">{categories.map(value => <button type="button" key={value} aria-pressed={category === value} onClick={() => setCategory(value)}>{value}</button>)}</div><div className="public-results-line"><p role="status">{filtered.length} {filtered.length === 1 ? 'service' : 'services'}{category !== 'All services' ? ' for ' + category.toLowerCase() : ' across every season'}</p><span>Choose services to compare or request together.</span></div>
      <div className="public-discovery-grid">{filtered.map(s => <DiscoveryCard key={s.id} service={s} selected={selected.includes(s.id)} onToggle={() => toggle(s.id)} />)}</div>
      {!filtered.length && <div className="public-empty"><Search size={32} /><h2>No matching services.</h2><p>Try a broader task, another season or all service types.</p><button className="button outline" type="button" onClick={resetFilters}>Reset filters</button></div>}
      {selection.length > 0 && <aside className="public-shortlist" aria-label="Your selected services"><div className="public-shortlist-heading"><span className="public-service-icon"><ClipboardList size={25} /></span><div><strong>{selection.length} {selection.length === 1 ? 'service' : 'services'} in your plan</strong><p>Refine the scope before submitting.</p></div></div><div className="public-shortlist-actions"><button className="button outline" type="button" aria-expanded={showComparison} onClick={() => setShowComparison(!showComparison)}>{showComparison ? 'Hide selection' : 'Review & compare'}</button><a className="button" href={quoteURL(selected)}>Get a quote <ArrowRight size={20} /></a><button type="button" className="public-clear-button" onClick={() => { setSelected([]); setShowComparison(false); }} aria-label="Clear selected services"><X size={23} /></button></div></aside>}
      {selection.length > 0 && showComparison && <section className="public-comparison" ref={comparisonRef} tabIndex={-1} aria-label="Compare selected services"><div className="public-section-heading"><div><div className="eyebrow">YOUR SELECTION</div><h2>A closer look.</h2></div><p>Compare frequency, included work and the details that need assessment. Remove any service you do not need.</p></div><div className="public-comparison-grid">{selection.map(s => <article key={s.id}><div className="public-comparison-title"><ServiceIcon name={s.icon} /><h3>{s.name}</h3><button type="button" onClick={() => toggle(s.id)} aria-label={'Remove ' + s.name}><X size={20} /></button></div><dl><div><dt>Typical frequency</dt><dd>{s.frequency}</dd></div><div><dt>Price basis</dt><dd>{s.price} {s.unit}</dd></div><div><dt>Work to agree</dt><dd>{s.includes.join(' · ')}</dd></div><div><dt>Scope to review</dt><dd>{s.scope}</dd></div></dl></article>)}</div></section>}
      <aside className="moving-service-entry"><Truck size={29} /><div><h2>Moving, with a plan.</h2><p>Compare four tiers, explore packing and settling-in options, and prepare a room-by-room inventory.</p></div><a className="button" href="/moving">Explore moving <ArrowUpRight size={21} /></a></aside><div className="public-scope-banner"><ClipboardList size={28} /><div><h3>A clear scope comes first.</h3><p>Assessment services need a review of access, method and availability. Specialist work is quoted separately or referred where appropriate.</p></div><a className="text-link" href="/terms">How requests work <ArrowUpRight size={20} /></a></div>
    </div><section className="container public-section"><PublicFAQ /></section></div>;
}

export function PublicServiceDetail({ id }: { id: string }) {
  const s = SERVICES.find(service => service.id === id);
  const [checked, setChecked] = useState<string[]>([]);
  if (!s) return <PublicIntro eyebrow="SERVICES" title="Find the care you need."><a href="/services">Explore all property services.</a></PublicIntro>;
  const preparation = prepByService[id] || ['Property address and the work you need', 'Approximate dimensions and clear photos', 'Access details and your preferred frequency'];
  const related = SERVICES.filter(service => (relatedByService[id] || []).includes(service.id));
  return <div className="public-upgrade"><div className="container public-breadcrumb"><a href="/services">All services</a><ChevronRight size={18} /><span>{s.name}</span></div><PublicIntro eyebrow={s.category + ' PROPERTY CARE'} title={s.name}>{s.summary}</PublicIntro><div className="container public-service-detail-layout"><div><article className="public-detail-main">{s.image && <img className="public-detail-image" src={s.image} width={1536} height={1024} alt={s.id === 'snow' ? 'A residential driveway in winter' : s.id === 'fall' ? 'Leaves raked beside a garden path' : 'A maintained lawn and residential garden'} />}<div className="public-detail-copy"><span className="public-kicker"><ServiceIcon name={s.icon} />{s.frequency}</span><h2>What to expect</h2><p>{s.description}</p><h3>What your quote can include</h3><ul className="public-checklist">{s.includes.map(item => <li key={item}><Check size={21} /><span>{item}</span></li>)}</ul><div className="public-scope-detail"><strong>Scope & considerations</strong><p>{s.scope}</p></div></div></article><section className="public-preparation"><div className="public-section-heading"><div><div className="eyebrow">MAKE YOUR REQUEST MORE USEFUL</div><h2>Your quote checklist</h2></div></div><p>Use this checklist as you gather your details. These ticks stay on this page; add the information to your service request.</p><div className="public-prep-checks">{preparation.map(item => <label key={item}><input type="checkbox" checked={checked.includes(item)} onChange={() => setChecked(current => current.includes(item) ? current.filter(x => x !== item) : [...current, item])} /><span>{item}</span></label>)}</div><div className="public-prep-progress"><span role="status">{checked.length} of {preparation.length} details ready</span><progress max={preparation.length} value={checked.length} aria-label="Request preparation progress" /></div></section></div><aside className="public-detail-aside"><div className="eyebrow">START WITH A REQUEST</div><h2>{s.price}</h2>{s.id === 'snow' && <p className="public-note">Single-driveway seasonal reference.<br />{SEASON}</p>}<p>Trios reviews your property and availability, then confirms the scope, applicable tax and scheduling terms in your final quote.</p><a className="button full" href={'/book?service=' + id}>Request this service <ArrowUpRight size={20} /></a><a className="button outline full" href="/planner">Build a combined plan</a><div className="public-aside-note"><CheckCircle2 size={21} /><span>No booking or payment is confirmed by starting a request.</span></div><a className="text-link" href="/areas"><MapPin size={19} />Check your service area</a></aside></div>{related.length > 0 && <section className="container public-section"><div className="public-section-heading"><div><div className="eyebrow">CONSIDER ALONGSIDE YOUR SERVICE</div><h2>While we’re there.</h2></div><a className="text-link" href={'/book?services=' + [id, ...related.map(service => service.id)].join(',')}>Request these together <ArrowRight size={20} /></a></div><div className="public-related-grid">{related.map(service => <a key={service.id} href={'/services/' + service.id}><ServiceIcon name={service.icon} size={29} /><h3>{service.name}</h3><p>{service.summary}</p><span>Explore service <ArrowUpRight size={20} /></span></a>)}</div></section>}<section className="container public-section public-no-top"><PublicFAQ searchable={false} /></section></div>;
}

const plans = [
  { id: 'winter', name: 'Winter Care', icon: Snowflake, kicker: 'A CLEARER START', description: 'A seasonal driveway plan with the access additions your home needs.', price: 'From $599', note: 'Per winter season · driveway reference', items: ['Seasonal driveway snowblowing', 'Optional walkways and steps', 'Optional salting and sanding', 'Priority and return visits by agreement'], href: '/book?plan=winter&service=snow' },
  { id: 'annual', name: 'Four-Season Care', icon: Layers, kicker: 'ONE PROPERTY. ONE CONNECTED PLAN.', description: 'Bring your winter clearing, regular mowing and seasonal resets together.', price: 'Quoted for your home', note: 'Scope, frequency and seasons agreed together', items: ['Winter driveway clearing', 'Growing-season lawn mowing', 'Spring yard cleanup', 'Fall and leaf cleanup'], href: '/book?plan=annual', featured: true },
  { id: 'lawn', name: 'Lawn Care', icon: Leaf, kicker: 'MORE TIME OUTSIDE', description: 'Regular mowing and edging, with garden care available by agreement.', price: 'Quoted for your lawn', note: 'Weekly or fortnightly visits', items: ['Lawn mowing and edge trimming', 'Obstacles trimmed around', 'Clippings cleared from paths', 'Optional garden and hedge care'], href: '/book?plan=lawn&service=lawn' },
];

export function PublicPlans() {
  const [size, setSize] = useState('1');
  const [salt, setSalt] = useState(false);
  const [walkway, setWalkway] = useState(false);
  const estimate = snowEstimate(size, salt);
  const services = ['snow', ...(salt ? ['ice'] : []), ...(walkway ? ['walkways'] : [])];
  const query = new URLSearchParams({ plan: 'winter', services: services.join(','), drivewaySize: size, salt: salt ? '1' : '0', walkway: walkway ? '1' : '0' });
  return <div className="public-upgrade"><PublicIntro eyebrow="Seasonal plans" title="Choose a care plan">Compare winter, summer and year-round care. <a href="#winter-estimate" className="text-link">Estimate snow clearing <ArrowRight size={17}/></a></PublicIntro><div className="container public-plan-grid">{plans.map(plan => <article className={'public-plan-card' + (plan.featured ? ' public-plan-featured' : '')} key={plan.id}>{plan.featured && <span className="public-plan-ribbon">CARE THROUGH THE WHOLE YEAR</span>}<plan.icon size={34} strokeWidth={1.6} /><div className="eyebrow">{plan.kicker}</div><h2>{plan.name}</h2><p>{plan.description}</p><div className="public-plan-price"><strong>{plan.price}</strong><span>{plan.note}</span></div><ul className="public-checklist">{plan.items.map(item => <li key={item}><Check size={21} /><span>{item}</span></li>)}</ul><a className={'button full' + (plan.featured ? ' lime' : ' outline')} href={plan.href}>Build this plan <ArrowUpRight size={21} /></a></article>)}</div>
    <section className="container public-section"><MovingFeatureBand compact /></section>
    <section className="container public-section" id="winter-estimate"><div className="public-winter-estimator"><div className="public-estimator-form"><div className="eyebrow"><Snowflake size={23} />PLAN YOUR WINTER</div><h2>Estimate winter care</h2><p>Explore the seasonal reference price, then request a property assessment. Final dimensions, access and additions are confirmed in your quote.</p><fieldset><legend>Driveway category</legend><div className="public-size-options">{[['1', 'Single'], ['2', 'Double'], ['3', 'Triple'], ['large', 'Larger / unsure']].map(([value, label]) => <label key={value} data-selected={size === value}><input type="radio" name="driveway-size" value={value} checked={size === value} onChange={() => setSize(value)} /><span>{label}</span></label>)}</div></fieldset><fieldset><legend>Additional care to quote</legend><div className="public-estimator-addons"><label><input type="checkbox" checked={salt} onChange={e => setSalt(e.target.checked)} /><span><strong>Salting</strong><span>Seasonal reference where available.</span></span></label><label><input type="checkbox" checked={walkway} onChange={e => setWalkway(e.target.checked)} /><span><strong>Walkways & steps</strong><span>Quoted separately for your agreed access.</span></span></label></div></fieldset></div><aside className="public-estimator-summary"><span className="public-kicker">WINTER REFERENCE</span><h3 aria-live="polite">{estimate === null ? 'Let’s assess it.' : money(estimate)}</h3><p>{estimate === null ? 'Ask us for a price based on your driveway and access.' : 'Seasonal driveway reference' + (salt ? ' with salting.' : '.')}</p><div className="public-estimator-season"><CalendarIcon /><span>{SEASON}</span></div><dl><div><dt>Driveway</dt><dd>{size === '1' ? 'Single' : size === '2' ? 'Double' : size === '3' ? 'Triple' : 'Larger / unsure'}</dd></div><div><dt>Salting</dt><dd>{salt ? 'Requested' : 'Not selected'}</dd></div><div><dt>Walkways</dt><dd>{walkway ? 'Quote requested' : 'Not selected'}</dd></div></dl><p className="public-note">Additional work, applicable tax and payment arrangements are set out in the final quote. This is not a confirmed total or route reservation.</p><a className="button lime full" href={'/book?' + query.toString()}>Continue with these choices <ArrowRight size={20} /></a></aside></div></section>
    <section className="container public-no-top public-section"><div className="public-section-heading"><div><div className="eyebrow">COMPARE YOUR STARTING POINT</div><h2>Choose what fits.</h2></div><p>Every plan is tailored. These are the core services to discuss in your property assessment.</p></div><div className="public-table-scroll" tabIndex={0} role="region" aria-label="Seasonal plan comparison, scroll horizontally on smaller screens"><table className="public-plan-table"><thead><tr><th scope="col">Included in your request</th><th scope="col">Winter Care</th><th scope="col">Four-Season Care</th><th scope="col">Lawn Care</th></tr></thead><tbody>{[['Driveway snowblowing', 'Core service', 'Core service', 'Add by agreement'], ['Growing-season mowing', 'Add by agreement', 'Core service', 'Core service'], ['Spring & fall cleanup', 'Add by agreement', 'Core service', 'Add by agreement'], ['Walkways, salting & garden care', 'Optional additions', 'Optional additions', 'Optional additions'], ['Scope, price & timing', 'Confirmed in quote', 'Confirmed in quote', 'Confirmed in quote']].map(row => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index}>{cell}</td>)}</tr>)}</tbody></table></div></section>
    <section className="public-season-background"><div className="container public-section"><SeasonalExplorer compact /></div></section><section className="container public-section"><PublicFAQ /></section></div>;
}
function CalendarIcon() { return <span className="public-calendar-symbol" aria-hidden="true"><Snowflake size={22} /></span>; }
