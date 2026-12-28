import type { Metadata } from "next";
import { CONTACT, AREAS, SERVICES } from '@/lib/catalog';
import { servicePath } from '@/lib/service-finder';
import { SiteApp } from "@/components/site-app";
import { socialOpenGraph, siteOrigin } from "@/lib/social-preview";

export const metadata: Metadata = {
  alternates: { canonical: siteOrigin },
  openGraph: { ...socialOpenGraph, url: siteOrigin },
};

const business = {
  "@context":"https://schema.org", "@type":"LocalBusiness",
  name:"Trios Snow and Mowing Inc.", url:siteOrigin, telephone:CONTACT.tel, email:CONTACT.email,
  logo:siteOrigin + "/brand/trios-logo.png",
  areaServed:AREAS.slice(0,-1).map(name=>({"@type":"City",name})),
  hasOfferCatalog:{"@type":"OfferCatalog",name:"Property care and moving",itemListElement:SERVICES.map(s=>({
    "@type":"Offer",itemOffered:{"@type":"Service",name:s.name,url:siteOrigin+servicePath(s.id)}
  }))}
};
export default function Home(){
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(business).replace(/</g,"\\u003c")}}/><SiteApp page="home"/></>;
}
