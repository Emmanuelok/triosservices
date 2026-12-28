import {siteOrigin} from '@/lib/social-preview';
import { SiteApp } from '@/components/site-app';
export const metadata={alternates:{canonical:siteOrigin+'/plans'},title:'Seasonal plans'+' · Trios'};
export default function Page(){return <SiteApp page="plans"/>;}
