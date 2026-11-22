"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, MapPin, Menu, Moon, Phone, X } from "lucide-react";
import { useState } from "react";
import { company } from "@/config/company";
import { groupLinks } from "@/config/routes";
const links=[["/","Home"],["/about","About"],["/services","Services"],["/solar-solutions","Solar Solutions"],["/products","Products"],["/finance","Finance"],["/government-schemes","Government Schemes"],["/projects","Projects"],["/blog","Blog"],["/contact","Contact"]];
const menus=["/services","/solar-solutions","/products","/finance"];
const mainPaths=["/solar-solutions","/services","/products","/projects","/contact"];
const mainLinks=mainPaths.map(path=>links.find(([href])=>href===path)!);
const moreLinks=links.filter(([path])=>path!=="/"&&!mainPaths.includes(path));
export function Brand(){return <Link href="/" className="brand" aria-label="AYANTRA home"><Image src="/brand/mark.webp" alt="" width={48} height={45}/><span><strong>AYANTRA</strong><small>Renewable Energy Solutions</small></span></Link>;}
export function Navigation(){
 const [mobile,setMobile]=useState(false);
 const [open,setOpen]=useState("");
 const pathname=usePathname();
 function choose(){setOpen("");setMobile(false);}
 function toggleTheme(){const root=document.documentElement;root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("ayantra-theme",root.dataset.theme);}catch{}}
 return <header className="site-header" onKeyDown={event=>{if(event.key==="Escape"){setOpen("");setMobile(false);}}}>
  <div className="utility"><div className="shell between"><span><MapPin size={15}/> Serving homes and businesses across Odisha</span><div><Link href="/track-request">Track request</Link><a href={"tel:"+company.primary}><Phone size={14}/> +91 96687 64030</a></div></div></div>
  <div className="nav-main"><div className="shell nav-inner"><Brand/>
   <nav className="desktop-navigation" aria-label="Main navigation">{mainLinks.map(([path,label])=><div key={path} className="nav-item" data-current={pathname===path||pathname.startsWith(path+"/")}><Link href={path} aria-current={pathname===path?"page":undefined} onClick={choose}>{label}</Link>{menus.includes(path)&&<>
    <button type="button" aria-label={label+" menu"} aria-expanded={open===path} onClick={()=>setOpen(open===path?"":path)}><ChevronDown size={14}/></button>
    {open===path&&<div className="mega"><strong>{label}</strong><div>{groupLinks(path.slice(1)).map(([href,item])=><Link onClick={choose} key={href} href={"/"+href}>{item.title}</Link>)}</div></div>}</>}</div>)}
    <div className="nav-item nav-more" data-current={moreLinks.some(([path])=>pathname===path||pathname.startsWith(path+"/"))}>
      <button type="button" aria-expanded={open==="more"} onClick={()=>setOpen(open==="more"?"":"more")}>Explore <ChevronDown size={15}/></button>
      {open==="more"&&<div className="mega"><div>{moreLinks.map(([path,label])=><Link key={path} href={path} onClick={choose}>{label}</Link>)}<Link href="/solar-calculator" onClick={choose}>Solar Calculator</Link><Link href="/support" onClick={choose}>Support</Link></div></div>}
    </div>
   </nav>
   <div className="nav-actions"><button className="icon-button" type="button" onClick={toggleTheme} aria-label="Toggle dark theme"><Moon size={19}/></button><Link href="/get-quote" className="btn btn-primary nav-quote" onClick={choose}>Get Free Quote</Link><button className="icon-button mobile-trigger" aria-label={mobile?"Close navigation":"Open navigation"} type="button" aria-expanded={mobile} aria-controls="mobile-navigation" onClick={()=>setMobile(!mobile)}>{mobile?<X size={22}/>:<Menu size={22}/>}</button></div>
   </div></div>
   {mobile&&<nav className="mobile-navigation" aria-label="Mobile navigation" id="mobile-navigation"><div className="shell">{links.map(([path,label])=>menus.includes(path)?<details key={path}><summary>{label}<ChevronDown size={16}/></summary><Link href={path} onClick={choose}>All {label.toLowerCase()}</Link>{groupLinks(path.slice(1)).map(([href,item])=><Link key={href} href={"/"+href} onClick={choose}>{item.title}</Link>)}</details>:<Link key={path} href={path} onClick={choose}>{label}</Link>)}<Link href="/get-quote" onClick={choose}>Get Free Quote</Link><Link href="/track-request" onClick={choose}>Track request</Link></div></nav>}
 </header>;
}
