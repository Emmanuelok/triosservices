import Link from 'next/link';
import { ArrowUpRight, Phone, Mail, MapPin } from 'lucide-react';
import { Brand } from './brand';
import { CONTACT } from '@/lib/catalog';

export function Footer({ accounts=false, quote="/book" }: { accounts?:boolean; quote?:string }) {
  return <footer className="t-footer">
    <div className="t-width">
      <div className="t-footer-grid">
        <div className="t-about"><Brand footer/><p>Property care and moving services in St. John’s and surrounding communities.</p><a href="/areas"><MapPin size={17}/>Check your service area</a></div>
        <nav aria-label="Property care services"><h2>Services</h2>
          <Link prefetch={false} href="/services/snow">Snow clearing</Link><Link prefetch={false} href="/services/lawn">Lawn &amp; garden</Link>
          <Link prefetch={false} href="/services?group=cleanup">Seasonal cleanup</Link><Link prefetch={false} href="/moving">Moving services</Link><Link prefetch={false} href="/services">All services</Link>
        </nav>
        <nav aria-label="Customer resources"><h2>Plan your care</h2>
          <a href="/plans">Seasonal plans</a><a href="/plans#winter-estimate">Winter estimate</a><a href="/planner">Care planner</a>
          {accounts && <a href="/portal">My property account</a>}<a href={quote}>{quote.startsWith("#") ? "Back to request" : "Get a quote"}</a><a href="/terms">How requests work</a>
        </nav>
        <div><h2>Get in touch</h2><a href={'tel:' + CONTACT.tel}><Phone size={18}/>{CONTACT.phone}</a><a href={'mailto:' + CONTACT.email}><Mail size={18}/>{CONTACT.email}</a><a href="/contact" className="t-btn t-lime">Contact Trios <ArrowUpRight size={18}/></a><div id="install-trios"/></div>
      </div>
      <div className="t-credits"><span>© {new Date().getFullYear()} Trios Snow and Mowing Inc.</span>
        <span>Designed and developed by <a href="https://avaloncreative.group" target="_blank" rel="noopener noreferrer">Avalon Creative Group</a></span>
        <a href="/privacy">Privacy</a><a href="/terms">Service information</a><span>Prices in CAD</span>
      </div>
    </div>
  </footer>;
}
