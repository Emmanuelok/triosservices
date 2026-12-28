import {siteOrigin} from '@/lib/social-preview';
import { SiteApp } from '@/components/site-app';
export const metadata={alternates:{canonical:siteOrigin+'/planner'},title:'Care planner'+' · Trios'};
export default function Page(){return <SiteApp page="planner"/>;}
