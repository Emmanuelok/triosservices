import {siteOrigin} from '@/lib/social-preview';
import { SiteApp } from '@/components/site-app';
export const metadata={alternates:{canonical:siteOrigin+'/terms'},title:'Service information'+' · Trios'};
export default function Page(){return <SiteApp page="terms"/>;}
