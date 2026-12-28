'use client';
import { Footer } from './site-footer';
import { useShortlist } from './use-shortlist';
import { CoastalNav } from './coastal-nav';
import { useCustomerReadiness } from './customer-tools';
import { Home } from './home-page';
import { lazy,Suspense } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import { ServiceIcon } from './shared';
const Moving=lazy(()=>import('./moving-public').then(m=>({default:m.MovingPublic})));
const Services=lazy(()=>import('./public-services').then(m=>({default:m.PublicServices})));
const ServiceDetail=lazy(()=>import('./public-services').then(m=>({default:m.PublicServiceDetail})));
const Plans=lazy(()=>import('./public-services').then(m=>({default:m.PublicPlans})));
const Booking=lazy(()=>import('./booking').then(m=>({default:m.Booking})));
const Portal=lazy(()=>import('./portal').then(m=>({default:m.Portal})));
const Planner=lazy(()=>import('./planner').then(m=>({default:m.Planner})));
import { ContactPage,AreasPage,PolicyPage } from './support-pages';
export { Brand } from './brand';
export function SiteApp({page,serviceId}:{page:string;serviceId?:string}){
  const {readiness} = useCustomerReadiness();
  const shortlist = useShortlist(page);
  const accounts = !!readiness?.accountsAvailable;
  return <div className={'site site-page-'+page}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <CoastalNav quote={shortlist.href} page={page} accounts={accounts}/>
    <main id="main-content">
      {page === 'home' ? <Home shortlist={shortlist}/> : <Suspense fallback={<div className="container t-loading" role="status">Loading Trios…</div>}>
        {page==='moving'?<Moving tierId={serviceId}/>:page==='services'?<Services shortlist={shortlist}/>:page==='service'?<ServiceDetail id={serviceId||''}/>:page==='plans'?<Plans/>:page==='book'?<Booking/>:page==='portal'?<Portal/>:page==='planner'?<Planner/>:page==='contact'?<ContactPage accounts={accounts}/>:page==='areas'?<AreasPage/>:<PolicyPage page={page}/>}
      </Suspense>}
    </main>
    <Footer quote={shortlist.href} accounts={accounts}/>
    <Toaster position="bottom-right" richColors closeButton/>
  </div>;
}
export function Intro({eyebrow,title,children}:{eyebrow:string;title:string;children?:React.ReactNode}){return <div className="page-intro container"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{children&&<p>{children}</p>}</div>}
export function ServiceCard({service:s,photo=false}:{service:any;photo?:boolean}){return <article className={"service-card service-card-"+s.id}>{photo&&s.image&&<img className="service-photo" src={s.image} alt={s.id==='moving'?'Packed moving boxes ready for a home move':s.name==='Snow clearing'?'A freshly cleared residential driveway':'A tidy lawn and garden'} loading="lazy"/>}<div className="service-card-body"><div className="service-top"><span className="icon-box"><ServiceIcon name={s.icon}/></span><span className="pill">{s.category}</span></div><h3><a href={'/services/'+s.id}>{s.name}</a></h3><p>{s.description}</p><div className="service-bottom"><span>{s.id==='snow'?<><strong>{s.price}</strong> <span className="muted">{s.unit}</span></>:<strong style={{fontSize:'1rem'}}>{s.price}</strong>}</span><a href={'/services/'+s.id} aria-label={'Explore '+s.name} className="icon-box" style={{width:48,height:48,borderRadius:50}}><ArrowUpRight size={17}/></a></div></div></article>}
