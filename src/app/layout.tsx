import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import "./field.css";
import "./solar-design.css";
import { company } from "@/config/company";
export const metadata:Metadata={metadataBase:new URL(company.site),title:{default:"AYANTRA Renewable Energy Solutions",template:"%s | AYANTRA"},description:"Solar installation, energy solutions and electric technology for homes and businesses across Odisha.",icons:{icon:"/brand/mark.webp"},openGraph:{siteName:company.name,type:"website",images:[{url:"/images/field-hero.webp",alt:"Illustrative aerial photograph of a solar rooftop in Odisha"}]}};
const themeScript="try{var t=localStorage.getItem('ayantra-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}";
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeScript}}/></head><body>{children}</body></html>;}
