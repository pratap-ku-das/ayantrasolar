"use client";
import { useState,useId } from "react";
import { BatteryCharging, House, PanelsTopLeft, UtilityPole } from "lucide-react";
const scenarios={
 "on-grid":{grid:true,battery:false,label:"On-grid",description:"Solar serves your property during the day, and the grid covers shortfalls. Export depends on utility approval."},
 hybrid:{grid:true,battery:true,label:"Hybrid",description:"Solar, a compatible battery and the utility can serve your property. A configured battery can back up selected circuits."},
 "off-grid":{grid:false,battery:true,label:"Off-grid",description:"Solar and a battery serve the property. Storage and load management help handle periods with lower generation."},
};
export function EnergyFlow({initial="on-grid"}:{initial?:keyof typeof scenarios}){
 const [mode,setMode]=useState(initial);
 const item=scenarios[mode];const marker=useId().replace(/[^a-zA-Z0-9_-]/g,"");
 return <section className="flow-panel"><div><h2>See how the power flows</h2><div className="chips" role="group" aria-label="Solar system type">{Object.entries(scenarios).map(([key,option])=><button type="button" key={key} aria-pressed={mode===key} onClick={()=>setMode(key as keyof typeof scenarios)}>{option.label}</button>)}</div><p aria-live="polite">{item.description}</p></div><div className="flow-map" aria-hidden="true">
  <svg viewBox="0 0 420 180" preserveAspectRatio="none"><defs><marker id={marker} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs><path className="flow-wire" d="M70 90H198" markerEnd={"url(#"+marker+")"}/>{item.grid&&<path className="flow-wire" d="M350 45H280Q257 45 257 66V90H224"/>}{item.battery&&<path className="flow-wire" d="M350 135H280Q257 135 257 110V90H224"/>}</svg>
  <div><span><PanelsTopLeft/></span>Solar panels</div><div><span><House/></span>Property</div><div className="flow-right"><div data-connected={item.grid}><span><UtilityPole/></span>Utility grid</div><div data-connected={item.battery}><span><BatteryCharging/></span>Battery</div></div>
 </div></section>;
}
