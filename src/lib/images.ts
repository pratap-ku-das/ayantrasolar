export function imageFor(path:string){
 if(path.includes("ev-"))return "/images/ev.webp";
 if(path.includes("induction"))return "/images/induction.webp";
 if(path.includes("commercial")||path.includes("industrial"))return "/images/commercial.webp";
 if(path.includes("off-grid")||path.includes("hybrid")||path.includes("solar-kit"))return "/images/equipment.webp";
 if(path.startsWith("services/"))return "/images/installation.webp";
 return "/images/roof.webp";
}
