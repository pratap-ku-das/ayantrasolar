"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { groupLinks } from "@/config/routes";
import { imageFor } from "@/lib/images";
export function Catalogue(){
 const [filter,setFilter]=useState("All");
 const items=groupLinks("products").filter(([path])=>filter==="All"||(filter==="EV"?path.includes("/ev-"):filter==="Solar"?path.includes("solar"):path.includes("induction")));
 return <><div className="chips" role="group" aria-label="Product category">{["All","Solar","EV","Cooking"].map(item=><button key={item} type="button" aria-pressed={filter===item} onClick={()=>setFilter(item)}>{item}</button>)}</div><div className="card-grid catalogue">{items.map(([path,item])=><article className="photo-card" key={path}><figure><Image src={imageFor(path)} alt="" fill sizes="(max-width: 650px) 100vw, 40vw"/><figcaption>Illustrative equipment</figcaption></figure><div><h2>{item.title}</h2><p>{item.intro}</p><Link className="btn btn-outline" href={"/"+path}>View specifications</Link></div></article>)}</div></>;
}
