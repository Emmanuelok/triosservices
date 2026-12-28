import {siteOrigin} from '@/lib/social-preview';
import { SiteApp } from '@/components/site-app';
export const metadata={alternates:{canonical:siteOrigin+'/areas'},title:'Service areas'+' · Trios'};
export default function Page(){return <SiteApp page="areas"/>;}
