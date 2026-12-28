import {siteOrigin} from '@/lib/social-preview';
import { SiteApp } from '@/components/site-app';
import { SERVICES } from '@/lib/catalog';
import { notFound, permanentRedirect } from 'next/navigation';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const s=SERVICES.find(s=>s.id===slug);return{alternates:{canonical:siteOrigin+(slug==='moving'?'/moving':'/services/'+slug)},title:(s?.name||'Service')+' · Trios',description:s?.description}}
export default async function Service({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(slug==='moving')permanentRedirect('/moving');if(!SERVICES.some(s=>s.id===slug))notFound();return <SiteApp page="service" serviceId={slug}/>}
