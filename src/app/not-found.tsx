import Link from "next/link";
import { Frame } from "@/components/layout/frame";
export default function NotFound(){return <Frame><section className="shell section"><h1>Page not found</h1><p>Explore AYANTRA’s solar services or return to the homepage.</p><Link href="/" className="btn btn-primary">Return home</Link></section></Frame>;}
