import {siteOrigin} from '@/lib/social-preview';
import { SiteApp } from '@/components/site-app';
export const metadata={alternates:{canonical:siteOrigin+'/book'},title:'Request a quote'+' · Trios'};
export default function Page(){return <SiteApp page="book"/>;}
