"use client";

import Image from "next/image";
import Link from "next/link";
import { Calculator, ClipboardCheck, Wrench } from "lucide-react";
import { useState } from "react";

const stages = [
  {
    label: "Estimate", icon: Calculator, image: "/images/field-hero.webp",
    title: "See what your roof could generate.",
    description: "Use your electricity bill and usable roof area to estimate system size, generation and potential savings.",
    href: "/solar-calculator", action: "Open solar calculator",
  },
  {
    label: "Plan", icon: ClipboardCheck, image: "/images/installation.webp",
    title: "Turn your estimate into a roof plan.",
    description: "An on-site assessment helps confirm shade, roof access and the electrical work your installation will need.",
    href: "/book-site-survey", action: "Book a site survey",
  },
  {
    label: "Maintain", icon: Wrench, image: "/images/equipment.webp",
    title: "Keep your solar system working.",
    description: "Ask for help with maintenance, equipment warnings or changes to an installation you already have.",
    href: "/services/solar-servicing", action: "Explore solar servicing",
  },
] as const;

export function SolarJourney() {
  const [selected, setSelected] = useState(0);
  const { icon: Icon, image, title, description, href, action } = stages[selected];

  return <section className="section shell solar-journey">
    <div className="journey-heading">
      <h2>From the first estimate to aftercare.</h2>
      <div className="journey-switch" role="group" aria-label="Solar planning stage">
        {stages.map(({ label }, index) => <button type="button" key={label} aria-pressed={selected === index} onClick={() => setSelected(index)}>{label}</button>)}
      </div>
    </div>
    <div className="journey-content">
      <figure className="journey-photo">
        <Image src={image} alt="" fill sizes="(max-width: 760px) 100vw, 55vw" />
        <figcaption>Illustrative image</figcaption>
      </figure>
      <div className="journey-info">
        <Icon size={29} aria-hidden="true" />
        <div aria-live="polite"><h3>{title}</h3><p>{description}</p></div>
        <Link href={href} className="btn btn-primary">{action}</Link>
      </div>
    </div>
  </section>;
}
