import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BatteryCharging, Building2, Check, CircleHelp, ClipboardCheck, FileText, House, Mail, MapPin, Phone, PlugZap, Sun, Wallet } from "lucide-react";
import { Frame } from "@/components/layout/frame";
import { Enquiry } from "@/components/forms/enquiry";
import { Tracking } from "@/components/forms/tracking";
import { Calculator } from "@/components/solar/calculator";
import { EnergyFlow } from "@/components/solar/energy-flow";
import { Catalogue } from "./catalogue";
import { imageFor } from "@/lib/images";
import { routes,groupLinks } from "@/config/routes";
import { company,mnre,portal,whatsapp } from "@/config/company";
import { faqs,guides,legal } from "@/config/editorial";
import { publicContent } from "@/lib/content";
import type { Kind } from "@/lib/validation";
const forms:Record<string,{kind:Kind;subject:string;steps:string[]}>={
 contact:{kind:"contact",subject:"General enquiry",steps:["Tell us how we can help.","Use your confirmation reference to check progress."]},
 "get-quote":{kind:"quote",subject:"Solar quotation",steps:["Share the property type and electricity use.","We review the request and discuss what a survey needs."]},
 "book-site-survey":{kind:"survey",subject:"Site survey",steps:["Include roof type, access details and preferred timing.","The team checks availability and confirms the visit."]},
 support:{kind:"support",subject:"Customer support",steps:["Describe the system and any warning shown.","Include an existing reference if you have one."]},
 careers:{kind:"career",subject:"Careers enquiry",steps:["Describe your experience and the type of work you are interested in.","The team can request further information if appropriate."]},
};
const visual:Record<string,string>={about:"/images/roof.webp",services:"/images/installation.webp","solar-solutions":"/images/commercial.webp",products:"/images/equipment.webp",projects:"/images/commercial.webp",gallery:"/images/roof.webp"};
function pageStyle(path:string){
 if(path==="solar-calculator"||path==="track-request")return "tool";
 if(forms[path])return "request";
 if(path.startsWith("finance"))return "finance";
 if(path==="projects"||path==="gallery")return "gallery";
 if(legal[path]||path==="blog"||path==="faq"||path==="sitemap")return "reference";
 return "energy";
}
const systemFacts = {
 "solar-solutions/on-grid": { icon:PlugZap, grid:"Connected", battery:"None in a standard system", style:"grid" },
 "solar-solutions/off-grid": { icon:Sun, grid:"Independent", battery:"Required", style:"independent" },
 "solar-solutions/hybrid": { icon:BatteryCharging, grid:"Connected", battery:"Supports compatible storage", style:"hybrid" },
};
export function pageMeta(path:string):Metadata{
 const item=routes[path]; const url="/"+path;
 return {title:item.title,description:item.intro,alternates:{canonical:url},openGraph:{title:item.title,description:item.intro,url,images:[{url:visual[path]||imageFor(path)}]}};
}
export function HeaderBlock({path}:{path:string}){
 const item=routes[path], image=visual[path]||(item.group&&item.group!=="finance"?imageFor(path):null);
 const category=item.group?routes[item.group].title:undefined;
 const Icon=path.startsWith("finance")?Wallet:path==="solar-calculator"?Sun:path==="track-request"?ClipboardCheck:path==="faq"?CircleHelp:FileText;
 return <section className={`page-head ${image?"photo-head":"text-head"} page-style-${pageStyle(path)}`}>
  <div className="shell page-head-inner"><div className="page-copy"><nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>{item.group&&<><span aria-hidden="true">/</span><Link href={"/"+item.group}>{category}</Link></>}<span aria-hidden="true">/</span><span aria-current="page">{item.title}</span></nav><h1>{item.title}</h1><p>{item.intro}</p>{image&&<Link href="#details" className="btn btn-primary">Explore {item.group==="products"?"specifications":"details"}</Link>}</div>
  {image?<figure><Image fill sizes="(max-width: 800px) 100vw, 48vw" src={image} alt="" preload/><figcaption>Illustrative image</figcaption></figure>:pageStyle(path)!=="reference"&&<div className="page-symbol" aria-hidden="true"><Icon size={72} strokeWidth={1.05}/></div>}</div>
 </section>;
}
function LinksGrid({group}:{group:string}){
 return <div className="card-grid directory-grid">
  {groupLinks(group).map(([path,item])=>{
   const system=systemFacts[path as keyof typeof systemFacts];
   const Icon=system?.icon||(group==="finance"?Wallet:group==="solar-solutions"?Building2:ClipboardCheck);
   return <Link className="panel link-card" data-system={system?.style} href={"/"+path} key={path}>
    <Icon size={25} aria-hidden="true"/>
    <h2>{item.title}</h2><p>{item.intro}</p>
    {system&&<dl className="system-facts"><div><dt>Utility grid</dt><dd>{system.grid}</dd></div><div><dt>Battery</dt><dd>{system.battery}</dd></div></dl>}
    <span className="solution-link">View details</span>
   </Link>;
  })}
 </div>;
}
function Published({kind,items}:{kind:string;items:Awaited<ReturnType<typeof publicContent>>}){
 if(!items.length)return null;
 return <section className="section compact"><h2>{kind==="projects"?"Published projects":kind==="products"?"Product specifications":kind==="blog"?"Updates from AYANTRA":"More answers"}</h2><div className="card-grid">{items.map(item=><article className="panel" key={item.id}>{item.image&&<div className="published-photo"><Image alt="" src={item.image} fill sizes="(max-width: 650px) 100vw, 35vw"/></div>}<h3>{item.title}</h3><p className="preserve">{item.body}</p>{kind==="products"&&<Link href={"/contact?subject="+encodeURIComponent(item.title)}>Ask about this product</Link>}</article>)}</div></section>;
}
export function FaqList({items=faqs}:{items?:readonly (readonly [string,string])[]}){return <div className="faq-list">{items.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>;}
function Contacts(){return <div className="contact-list"><div><MapPin/> <address>{company.address}</address></div><div><Phone/><div><a href={"tel:"+company.primary}>+91 96687 64030</a><a href={"tel:"+company.secondary}>+91 91248 37753</a></div></div><div><Mail/><div>{[company.general,company.support,company.business].map(email=><a key={email} href={"mailto:"+email}>{email}</a>)}</div></div><a className="btn btn-outline" href={whatsapp}>Chat on WhatsApp</a></div>;}
export const projectImages=[{src:"/images/roof.webp",name:"Residential rooftop layout",href:"/solar-solutions/residential"},{src:"/images/commercial.webp",name:"Commercial rooftop concept",href:"/solar-solutions/commercial"},{src:"/images/installation.webp",name:"Installation assessment",href:"/services/solar-installation"}];
function Gallery({project}:{project:boolean}){
 const images=project?projectImages:[...projectImages,{src:"/images/equipment.webp",name:"Solar equipment",href:"/products/solar-kits"},{src:"/images/ev.webp",name:"Electric mobility equipment",href:"/products/ev-scooters"}];
 return <div className="photo-grid">{images.map(item=><figure key={item.src} className="photo-card"><div className="gallery-image"><Image src={item.src} alt={item.name} fill sizes="(max-width: 650px) 100vw, 40vw"/></div><figcaption><strong>{item.name}</strong><span>Illustrative concept</span><Link href={item.href}>Explore this application</Link></figcaption></figure>)}</div>;
}
export function SchemeContent(){return <div className="scheme-grid"><div className="panel"><h2>Indicative central assistance</h2><dl className="calc-details"><div><dt>1 kWp</dt><dd>₹30,000</dd></div><div><dt>2 kWp</dt><dd>₹60,000</dd></div><div><dt>3 kWp or above</dt><dd>₹78,000 maximum</dd></div></dl><p>These amounts apply to eligible residential systems in general-category states. Actual assistance depends on the eligible capacity and verification. Check Odisha-specific support with your distribution utility.</p><p><a href={mnre}>Read the MNRE operational guidelines</a></p><a className="btn btn-primary" href={portal}>Open the National Portal</a></div><div className="panel"><h2>How to apply</h2><ol className="steps-list"><li>Register on the National Portal using the details from your residential electricity bill.</li><li>Follow your DISCOM’s feasibility process. Select a vendor listed by the portal and confirm equipment requirements.</li><li>After installation, request net metering and inspection. Net metering uses the utility-approved metering arrangement and applicable billing rules.</li><li>Follow the portal’s commissioning and bank verification steps. Keep a recent bill, application details and the documents requested by your DISCOM.</li></ol><p>Funding and approval depend on the competent authority. Commercial and industrial connections are outside this residential component.</p></div></div>;}
export async function PublicPage({path,reference="",subject=""}:{path:string;reference?:string;subject?:string}){
 const item=routes[path], currentForm=forms[path];
 let body;
 if(currentForm) body=<div className="form-layout"><aside className="panel"><h2>{path==="contact"?"Contact details":"What happens next"}</h2>{path==="contact"?<Contacts/>:<><ol className="steps-list">{currentForm.steps.map(step=><li key={step}>{step}</li>)}</ol><Link href="/track-request">Track an existing request</Link></>}</aside><Enquiry kind={currentForm.kind} subject={subject||currentForm.subject}/></div>;
 else if(item.group){
  const mode=path.split("/").at(-1);
  body=<>{item.group==="solar-solutions"&&["on-grid","off-grid","hybrid"].includes(mode||"")&&<EnergyFlow initial={mode as "on-grid"|"off-grid"|"hybrid"}/>}
  <div className="form-layout detail-layout"><div className="panel"><h2>{item.group==="products"?"Specifications to confirm":item.group==="finance"?"Eligibility and documents":"What to plan for"}</h2><ul className="check-list">{item.points?.map(point=><li key={point}><Check size={19}/>{point}</li>)}</ul>
   {item.group==="finance"?<p>AYANTRA handles enquiries. The authorised lending institution sets approval, interest rates, fees, repayment and disbursement terms. Share documents only through a verified lender channel.</p>:item.group==="products"?<p>Exact models, product features, warranty and availability are confirmed in the written quote.</p>:<><h3>From survey to handover</h3><p>Start with a site and load assessment. Review the equipment scope and utility requirements in writing, then agree installation, testing and handover.</p><Link href="/book-site-survey">Request a site survey</Link></>}</div><Enquiry kind={item.kind||"contact"} subject={item.title}/></div></>;
 }else if(legal[path])body=<div className="legal-layout"><nav className="panel" aria-label="On this page">{legal[path].map(([title],index)=><a key={title} href={"#section-"+index}>{title}</a>)}</nav><article className="panel legal-article">{["privacy-policy","terms-and-conditions"].includes(path)&&<p className="notice">Draft for company and legal review before publication.</p>}{legal[path].map(([title,copy],index)=><section id={"section-"+index} key={title}><h2>{title}</h2><p>{copy}</p></section>)}</article></div>;
 else if(path==="solar-calculator")body=<Calculator/>;
 else if(path==="track-request")body=<div className="narrow"><Tracking reference={reference}/></div>;
 else if(path==="products")body=<><Catalogue/><Published kind="products" items={await publicContent("products")}/></>;
 else if(["services","solar-solutions","finance"].includes(path))body=<>{path==="finance"&&<p className="notice">Loan approval, rates and disbursement depend on the authorised lending institution.</p>}<LinksGrid group={path}/>{path==="solar-solutions"&&<EnergyFlow/>}</>;
 else if(path==="government-schemes")body=<><LinksGrid group={path}/><p className="notice">Always confirm current rules and funding on the National Portal or with your distribution utility.</p></>;
 else if(path==="government-schemes/pm-surya-ghar")body=<SchemeContent/>;
 else if(path==="projects"||path==="gallery")body=<><Published kind="projects" items={await publicContent("projects")}/><Gallery project={path==="projects"}/>{path==="projects"&&<Link className="btn btn-outline" href="/gallery">View the gallery</Link>}</>;
 else if(path==="blog")body=<><Published kind="blog" items={await publicContent("blog")}/><div className="article-stack">{guides.map(guide=><details className="panel" key={guide.title}><summary>{guide.title}</summary><p><strong>{guide.intro}</strong></p><p>{guide.body}</p></details>)}</div></>;
 else if(path==="faq")body=<FaqList items={[...faqs,...(await publicContent("faqs")).map(item=>[item.title,item.body] as const)]}/>;
 else if(path==="sitemap")body=<nav className="sitemap-grid" aria-label="All public pages"><Link href="/">Home</Link>{Object.entries(routes).map(([href,page])=><Link key={href} href={"/"+href}>{page.title}</Link>)}</nav>;
 else if(path==="about")body=<><div className="card-grid">{[[House,"Homes","Design for your household’s roof, energy use and backup needs."],[Building2,"Businesses","Review daytime demand and installation needs around operating hours."],[ClipboardCheck,"Installation and servicing","Agree the scope, equipment and handover process before work starts."]].map(([Icon,title,copy])=>{const Symbol=Icon as typeof House;return <article className="panel" key={String(title)}><Symbol/><h2>{String(title)}</h2><p>{String(copy)}</p></article>;})}</div><section className="section compact"><Contacts/></section></>;
 return <Frame><HeaderBlock path={path}/><div className={`shell section inner-content content-style-${pageStyle(path)}`} id="details">{body}</div></Frame>;
}
