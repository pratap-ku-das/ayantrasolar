import type { MetadataRoute } from "next";
import { company } from "@/config/company";
import { routes } from "@/config/routes";
export default function sitemap():MetadataRoute.Sitemap{return ["",...Object.keys(routes)].map(path=>({url:company.site+"/"+path}));}
