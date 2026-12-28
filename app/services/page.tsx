import {siteOrigin} from '@/lib/social-preview';
import { SiteApp } from '@/components/site-app';
export const metadata={alternates:{canonical:siteOrigin+'/services'},title:'Property care & moving services'+' · Trios'};
export default function Page(){return <SiteApp page="services"/>;}
