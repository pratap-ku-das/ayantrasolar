"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect,useState } from "react";
import { Box,Sun,RotateCcw } from "lucide-react";
import { motion,useReducedMotion } from "framer-motion";
const Scene=dynamic(()=>import("./scene"),{ssr:false,loading:()=> <p className="studio-message" role="status">Loading 3D model…</p>});
export function SolarStudio(){
 const [open,setOpen]=useState(false),[ready,setReady]=useState(false),[message,setMessage]=useState(""),[light,setLight]=useState(12),[roof,setRoof]=useState(false);
 const reduced=useReducedMotion();
 useEffect(()=>{if(!open)return;const dialog=document.getElementById("solar-studio") as HTMLDialogElement;dialog.showModal();return ()=>{if(dialog.open)dialog.close();};},[open]);
 function start(){
  setMessage("");setReady(false);setOpen(true);
  try {
   const canvas=document.createElement("canvas"),gl=canvas.getContext("webgl2",{failIfMajorPerformanceCaveat:true});
   if(!gl){setMessage("Live 3D is unavailable on this device. The illustrated rooftop is shown.");return;}
   gl.getExtension("WEBGL_lose_context")?.loseContext();
   setReady(true);
  }catch{setMessage("Live 3D is unavailable. The illustrated rooftop is shown.");}
 }
 return <><motion.button type="button" className="studio-launch" onClick={start} whileHover={reduced?undefined:{scale:1.025}}><span><Box size={22}/></span><span><strong>Explore the solar house</strong><small>Interactive 3D rooftop</small></span></motion.button>
 {open&&<dialog id="solar-studio" aria-labelledby="studio-heading" className="studio-dialog" onClose={()=>setOpen(false)} onCancel={()=>setOpen(false)}><div className="between studio-top"><div><h2 id="studio-heading">Solar house studio</h2><p>Rotate the roof and explore sunlight across the day.</p></div><button className="btn btn-outline" onClick={()=>setOpen(false)}>Close</button></div>
  <div className="studio-view">{ready?<Scene hour={light} roof={roof} reduced={Boolean(reduced)} onLoss={()=>{setReady(false);setMessage("The 3D connection stopped. The illustrated rooftop is shown.");}}/>:<Image src="/images/studio-house.webp" alt="Architectural illustration of a house with rooftop solar" fill sizes="(max-width: 880px) 100vw, 840px"/>}</div>
  {message&&<p className="studio-message" role="status">{message}</p>}
  {ready&&<div className="studio-controls"><label><Sun size={18}/> Sunlight · {light}:00 <input type="range" min={7} max={18} value={light} onChange={event=>setLight(Number(event.target.value))}/></label><button className="btn btn-outline" aria-pressed={roof} onClick={()=>setRoof(!roof)}><RotateCcw size={16}/>{roof?"Street view":"Roof view"}</button></div>}
 </dialog>}</>;
}
