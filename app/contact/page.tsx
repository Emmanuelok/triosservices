import {siteOrigin} from '@/lib/social-preview';
import { SiteApp } from '@/components/site-app';
export const metadata={alternates:{canonical:siteOrigin+'/contact'},title:'Contact Trios'+' · Trios'};
export default function Page(){return <SiteApp page="contact"/>;}
