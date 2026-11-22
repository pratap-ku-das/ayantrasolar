import Image from "next/image";
import Link from "next/link";
import { BatteryCharging, Building2, Calculator, ClipboardCheck, CookingPot, House, MapPin, PanelsTopLeft, PlugZap, Sun, Wrench, Zap } from "lucide-react";
import { Frame } from "@/components/layout/frame";
import { SolarStudio } from "@/components/three/solar-studio";
import { EnergyFlow } from "@/components/solar/energy-flow";
import { SolarJourney } from "@/components/solar/solar-journey";
import { FaqList,projectImages } from "@/components/pages/public-page";
import { Button } from "@/components/ui/button";
import { company } from "@/config/company";
import { faqs } from "@/config/editorial";
import { publicContent } from "@/lib/content";
export const metadata={title:{absolute:"AYANTRA | Rooftop Solar in Odisha"},alternates:{canonical:"/"}};
const steps=[["Site survey","Inspect your roof and review your energy use."],["Design and quote","Compare an itemised scope and system options."],["Installation","Agree access, timing and commissioning."],["Handover","Receive equipment details and maintenance guidance."]];
const solutionCards=[{name:"Residential solar",image:"/images/roof.webp",href:"/solar-solutions/residential",icon:House,text:"Designed around the roof you have and the power you use."},{name:"Commercial solar",image:"/images/commercial.webp",href:"/solar-solutions/commercial",icon:Building2,text:"Match generation to the working hours of your business."},{name:"Industrial solar",image:"/images/installation.webp",href:"/solar-solutions/industrial",icon:Zap,text:"Plan around facility loads, access and operating schedules."}];
const systems = [
  { name:"On-grid", path:"on-grid", icon:PlugZap, summary:"Use your solar generation during the day and draw from the grid when needed.", grid:"Connected", battery:"None in a standard system" },
  { name:"Hybrid", path:"hybrid", icon:BatteryCharging, summary:"Pair solar with compatible storage to back up selected circuits.", grid:"Connected", battery:"Supports compatible storage" },
  { name:"Off-grid", path:"off-grid", icon:Sun, summary:"Power a property that cannot rely on a utility connection.", grid:"Independent", battery:"Required" },
] as const;
const structured={"@context":"https://schema.org","@type":"LocalBusiness",name:company.name,url:company.site,telephone:company.primary,email:company.general,image:company.site+"/images/field-hero.webp",areaServed:{"@type":"AdministrativeArea",name:"Odisha"},address:{"@type":"PostalAddress",streetAddress:"Thalakudi, Near Ganesh Temple, Mangalpur",addressLocality:"Jajpur",addressRegion:"Odisha",postalCode:"755011",addressCountry:"IN"}};
export default async function Home(){
 const [completed,testimonials]=await Promise.all([publicContent("projects"),publicContent("testimonials")]);
 return <Frame>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,"\\u003c")}}/>
  <section className="home-hero solar-hero">
    <div className="shell solar-hero-layout">
      <div className="hero-copy">
        <p className="hero-kicker"><Sun size={18}/> Solar energy for Odisha</p>
        <h1>Powering a cleaner, <em>brighter tomorrow.</em></h1>
        <p className="hero-subtitle">Rooftop solar for homes, businesses and industry, with local support from site survey through installation and servicing.</p>
        <div className="actions"><Button asChild><Link href="/get-quote">Get a free solar quote</Link></Button><Button asChild variant="outline"><Link href="#compare-systems">Compare systems</Link></Button></div>
      </div>
      <div className="solar-hero-visual">
        <div className="solar-orbits" aria-hidden="true"/>
        <picture><source media="(max-width: 700px)" srcSet="/images/solar-exploded-mobile.webp"/><Image src="/images/solar-exploded.webp" alt="Exploded illustration of rooftop solar panels over a modern house" fill loading="eager" fetchPriority="high" unoptimized sizes="(max-width: 760px) 94vw, 50vw"/></picture>
        <SolarStudio/>
      </div>
    </div>
  </section>
  <div className="solar-shortcuts"><div className="shell quick-links"><Link href="/solar-calculator"><span className="tile-icon"><Calculator/></span><div><strong>Estimate your savings</strong><small>Use your bill and roof area</small></div></Link><Link href="/government-schemes/pm-surya-ghar"><span className="tile-icon"><Sun/></span><div><strong>Check household assistance</strong><small>PM Surya Ghar guidance</small></div></Link><Link href="/book-site-survey"><span className="tile-icon"><ClipboardCheck/></span><div><strong>Book a site survey</strong><small>Plan with a local team</small></div></Link></div></div>
  <section className="section solar-compare" id="compare-systems"><div className="shell">
    <header className="compare-heading"><h2>Find the right solar system.</h2><p>Compare grid connection and battery options for your property.</p></header>
    <div className="system-options">{systems.map(({name,path,icon:Icon,summary,grid,battery})=><article key={path} className="system-option" data-system={path}>
      <div className="system-icon"><Icon size={24} aria-hidden="true"/></div>
      <h3>{name}</h3><p>{summary}</p>
      <dl><div><dt>Utility grid</dt><dd>{grid}</dd></div><div><dt>Battery</dt><dd>{battery}</dd></div></dl>
      <Link className="btn btn-outline" href={`/solar-solutions/${path}`}>Explore {name.toLowerCase()}</Link>
    </article>)}</div>
    <EnergyFlow/>
  </div></section>
  <SolarJourney/>
  <section className="section tint home-systems"><div className="shell"><div className="section-head"><div><p className="overline">Solar solutions</p><h2>Designed for the way you use power.</h2></div><Link className="btn btn-outline" href="/solar-solutions">See all solar solutions</Link></div><div className="card-grid">{solutionCards.map(({name,image,href,icon:Icon,text})=><Link className="photo-card home-solution" key={name} href={href}><figure><Image src={image} alt="" fill sizes="(max-width: 650px) 100vw, 35vw"/></figure><div><Icon size={24}/><h3>{name}</h3><p>{text}</p><span className="solution-link">Explore {name.toLowerCase()}</span></div></Link>)}</div></div></section>
  <section className="section shell split about-home"><figure className="editorial-photo"><Image src="/images/installation.webp" fill sizes="(max-width: 800px) 100vw, 50vw" alt="Illustration of a technician assessing rooftop solar"/><figcaption>Illustrative rooftop assessment</figcaption></figure><div><p className="overline">About AYANTRA</p><h2>Good solar starts with a good plan.</h2><p>From Jajpur, we help customers across Odisha plan rooftop solar, efficient products and the next steps for installation and servicing.</p><ul className="benefits"><li><MapPin/><div><strong>Local service</strong><span>Support built around your property, roof and utility.</span></div></li><li><Wrench/><div><strong>From survey to handover</strong><span>Review the proposed equipment and scope in writing.</span></div></li><li><BatteryCharging/><div><strong>Options for backup</strong><span>Compare grid-connected, hybrid and independent systems.</span></div></li></ul><Link href="/about" className="btn btn-outline">About our team</Link></div></section>
  <section className="section shell"><div className="section-head"><div><p className="overline">Products</p><h2>Put clean energy to work.</h2></div><Link href="/products" className="btn btn-outline">Browse the catalogue</Link></div>
    <div className="solar-product-grid">
      <article className="feature-photo"><Image src="/images/equipment.webp" alt="" fill sizes="(max-width:650px) 100vw, 52vw"/><div><PanelsTopLeft/><h3>Rooftop solar kits</h3><Link href="/products/solar-kits">View solar kits</Link></div></article>
      <article className="feature-photo"><Image src="/images/ev.webp" alt="" fill sizes="(max-width:650px) 100vw, 26vw"/><div><PlugZap/><h3>Electric mobility</h3><Link href="/products/ev-chargers">EV chargers</Link><Link href="/products/ev-scooters">EV scooters</Link></div></article>
      <article className="feature-photo"><Image src="/images/induction.webp" alt="" fill sizes="(max-width:650px) 100vw, 26vw"/><div><CookingPot/><h3>Induction cooking</h3><Link href="/products/electric-induction">View induction products</Link></div></article>
    </div>
  </section>
  <section className="section shell"><p className="overline">Installation process</p><h2>Four steps from survey to handover.</h2><ol className="process-grid">{steps.map(([title,copy],i)=><li key={title}><span>{i+1}</span><div><h3>{title}</h3><p>{copy}</p></div></li>)}</ol></section>
  <section className="section tint"><div className="shell"><div className="section-head"><div><p className="overline">Project concepts</p><h2>See the possibilities for your roof.</h2></div><Link href="/projects" className="btn btn-outline">Explore project layouts</Link></div><div className="photo-grid">{projectImages.map(item=><figure key={item.src} className="photo-card"><div className="gallery-image"><Image src={item.src} fill alt="" sizes="(max-width:650px) 100vw, 34vw"/></div><figcaption><strong>{item.name}</strong><span>Illustrative concept</span></figcaption></figure>)}</div></div></section>
  {completed.length>0&&<section className="section shell"><h2>Completed projects</h2><div className="card-grid published-grid">{completed.slice(0,3).map(item=><article className="panel" key={item.id}>{item.image&&<div className="published-photo"><Image src={item.image} fill alt="" sizes="(max-width:650px) 100vw, 34vw"/></div>}<h3>{item.title}</h3><p className="preserve">{item.body}</p></article>)}</div><Link href="/projects">See all projects</Link></section>}
  {testimonials.length>0&&<section className="section tint"><div className="shell"><h2>What customers say</h2><div className="card-grid published-grid">{testimonials.slice(0,3).map(item=><figure className="panel" key={item.id}><blockquote className="preserve">{item.body}</blockquote><figcaption><strong>{item.title}</strong></figcaption></figure>)}</div></div></section>}
  <section className="section shell faq-home"><div><p className="overline">Frequently asked questions</p><h2>Start with answers.</h2><Link href="/faq">See all answers</Link></div><FaqList items={faqs.slice(0,4)}/></section>
  <section className="shell callout"><div><h2>Let’s talk about your property.</h2><p>Ask about rooftop solar, EV charging or an installation you already have.</p></div><div className="actions"><Link className="btn btn-primary" href="/get-quote">Get a free quote</Link><Link className="btn btn-outline" href="/contact">Contact AYANTRA</Link></div></section>
 </Frame>;
}
