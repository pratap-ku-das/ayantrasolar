import Link from "next/link";
import Image from "next/image";
import { MessageCircle, ClipboardPenLine } from "lucide-react";
import { company,whatsapp } from "@/config/company";
const sections=[
 ["Company",[["About Us","about"],["Projects","projects"],["Careers","careers"],["Contact","contact"]]],
 ["Solar Services",[["Solar Installation","services/solar-installation"],["Solar Servicing","services/solar-servicing"],["Net Metering","services/net-metering"],["Solar Kits","products/solar-kits"]]],
 ["Products",[["EV Chargers","products/ev-chargers"],["EV Scooters","products/ev-scooters"],["Electric Induction","products/electric-induction"]]],
 ["Financial Services",[["Home Loan","finance/home-loan"],["Car Loan","finance/car-loan"],["Personal Loan","finance/personal-loan"],["Business Loan","finance/business-loan"]]],
 ["Legal",[["Privacy Policy","privacy-policy"],["Terms & Conditions","terms-and-conditions"],["Cookie Policy","cookie-policy"],["Disclaimer","disclaimer"],["Accessibility","accessibility"],["Sitemap","sitemap"]]],
] as const;
export function Footer(){return <><div className="floating-actions"><Link href="/get-quote" aria-label="Open enquiry form"><ClipboardPenLine size={20}/></Link><a href={whatsapp} aria-label="Chat on WhatsApp"><MessageCircle size={23}/></a></div><footer className="site-footer"><div className="shell"><div className="footer-top"><Link className="footer-logo" href="/"><Image src="/brand/official-logo.webp" alt={company.name+" home"} width={115} height={83}/></Link><p>Powering a Cleaner, Brighter Tomorrow.</p></div><div className="footer-grid">{sections.map(([name,items])=><nav aria-label={name} key={name}><h2>{name}</h2>{items.map(([label,path])=><Link key={path} href={"/"+path}>{label}</Link>)}</nav>)}<div><h2>Contact</h2><a href={"tel:"+company.primary}>+91 96687 64030</a><a href={"tel:"+company.secondary}>+91 91248 37753</a>{[company.general,company.support,company.business].map(email=><a key={email} href={"mailto:"+email}>{email}</a>)}<address>{company.address}</address><a href={whatsapp}>WhatsApp</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {company.name}</span><span>Developed by <strong>BalajiOne Enterprises</strong></span><Link href="/admin/login">Staff access</Link></div></div></footer></>}
