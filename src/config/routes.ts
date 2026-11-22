import type { Kind } from "@/lib/validation";
export type PageInfo={title:string;intro:string;points?:string[];kind?:Kind;group?:string};
export const routes:Record<string,PageInfo>={
  "about": {
    "title": "Built for a cleaner Odisha",
    "intro": "Learn how AYANTRA helps homes and businesses assess solar and efficient technology."
  },
  "services": {
    "title": "From roof survey to switch-on",
    "intro": "Explore installation, servicing, net metering, materials and charging support."
  },
  "solar-solutions": {
    "title": "Solar designed around your property",
    "intro": "Compare on-grid, off-grid and hybrid systems across homes, businesses and industry."
  },
  "products": {
    "title": "Technology for a more efficient tomorrow",
    "intro": "Explore solar kits, EV charging, electric scooters and induction cooking."
  },
  "finance": {
    "title": "Understand your financing options",
    "intro": "Discuss home, car, personal or business financing enquiries."
  },
  "government-schemes": {
    "title": "Government scheme guidance",
    "intro": "Understand the residential rooftop solar process and where to verify assistance."
  },
  "solar-calculator": {
    "title": "Solar savings calculator",
    "intro": "Explore an indicative rooftop size, generation, cost and bill impact."
  },
  "projects": {
    "title": "See what rooftop solar can look like",
    "intro": "Explore design concepts for homes and businesses in Odisha."
  },
  "gallery": {
    "title": "A closer look at solar",
    "intro": "Browse illustrative rooftop, equipment and installation imagery."
  },
  "blog": {
    "title": "Field notes on clean energy",
    "intro": "Practical guides to help you plan, compare and ask better questions."
  },
  "faq": {
    "title": "Your solar questions, answered",
    "intro": "Find clear guidance on roofs, backup, utility approval, products and enquiries."
  },
  "contact": {
    "title": "Talk to the AYANTRA team",
    "intro": "Get general information or ask about the right next step for your property."
  },
  "get-quote": {
    "title": "Get a free solar quote",
    "intro": "Tell us about your property and energy goals to start a quotation request."
  },
  "book-site-survey": {
    "title": "Book a site survey",
    "intro": "Share your location and preferred timing. The team will confirm availability."
  },
  "support": {
    "title": "Customer support",
    "intro": "Report a service issue or request after-installation assistance."
  },
  "track-request": {
    "title": "Track your request",
    "intro": "Check your status, read replies and send a follow-up using your request reference and mobile number."
  },
  "careers": {
    "title": "Build cleaner energy with us",
    "intro": "Share your interests and qualifications with the AYANTRA team."
  },
  "privacy-policy": {
    "title": "Privacy policy",
    "intro": "How AYANTRA handles information you share with this website."
  },
  "terms-and-conditions": {
    "title": "Terms and conditions",
    "intro": "The terms for using the website and making service, product or finance enquiries."
  },
  "cookie-policy": {
    "title": "Cookie policy",
    "intro": "How essential cookies and device preferences are used."
  },
  "disclaimer": {
    "title": "Disclaimer",
    "intro": "Important limitations on published information and illustrative estimates."
  },
  "accessibility": {
    "title": "Accessibility",
    "intro": "Accessible ways to use the site and contact AYANTRA for help."
  },
  "sitemap": {
    "title": "Website sitemap",
    "intro": "Find every public AYANTRA page."
  },
  "government-schemes/pm-surya-ghar": {
    "title": "PM Surya Ghar Muft Bijli Yojana",
    "intro": "Centrally supported rooftop solar for eligible residential consumers."
  },
  "services/solar-installation": {
    "title": "Solar installation",
    "intro": "Design and install a rooftop system around your actual load, shade and usable roof area.",
    "points": [
      "Measure roof area, access and shading",
      "Select structure, modules, inverter and protection",
      "Confirm commissioning checks, documentation and maintenance"
    ],
    "kind": "quote",
    "group": "services"
  },
  "services/solar-servicing": {
    "title": "Solar servicing",
    "intro": "Restore visibility into system performance with inspection, cleaning guidance and diagnostics.",
    "points": [
      "Review generation logs and inverter alerts",
      "Check accessible mounting, cables and protection",
      "Receive findings and an itemised repair scope"
    ],
    "kind": "service",
    "group": "services"
  },
  "services/net-metering": {
    "title": "Net metering",
    "intro": "Coordinate the technical and paperwork steps required by your distribution utility.",
    "points": [
      "Confirm interconnection and eligible capacity",
      "Prepare single-line diagrams and required documents",
      "Schedule inspections and meter change with the utility"
    ],
    "kind": "service",
    "group": "services"
  },
  "services/solar-materials": {
    "title": "Solar materials",
    "intro": "Discuss a coordinated bill of materials for a new installation or repair.",
    "points": [
      "Identify module wattage, inverter topology and compatibility",
      "Specify structural mounting, connectors and protection",
      "Confirm documentation, warranty terms and availability in a quote"
    ],
    "kind": "product",
    "group": "services"
  },
  "services/ev-charging": {
    "title": "EV charging",
    "intro": "Plan a suitable charging point for your vehicle, parking space and electrical supply.",
    "points": [
      "Check vehicle inlet and AC or DC charging needs",
      "Verify sanctioned load, protection and cable route",
      "Agree installation and commissioning scope"
    ],
    "kind": "product",
    "group": "services"
  },
  "solar-solutions/on-grid": {
    "title": "On-grid solar",
    "intro": "Generate daytime power and stay connected to the utility. A standard grid-tied inverter shuts down during a grid outage.",
    "points": [
      "Best where daytime demand and grid reliability are strong",
      "Uses modules, a grid-tied inverter and approved protection",
      "Export or settlement depends on your utility and meter"
    ],
    "kind": "quote",
    "group": "solar-solutions"
  },
  "solar-solutions/off-grid": {
    "title": "Off-grid solar",
    "intro": "Design independent power for sites without a reliable grid connection.",
    "points": [
      "Identify essential loads and peak demand",
      "Size modules, inverter and battery for low-generation periods",
      "Agree backup duration, load management and maintenance"
    ],
    "kind": "quote",
    "group": "solar-solutions"
  },
  "solar-solutions/hybrid": {
    "title": "Hybrid solar",
    "intro": "Combine solar with compatible battery storage to back up selected circuits.",
    "points": [
      "Identify essential loads and desired backup duration",
      "Match battery capacity and inverter rating to those loads",
      "Confirm changeover, earthing and utility requirements"
    ],
    "kind": "quote",
    "group": "solar-solutions"
  },
  "solar-solutions/residential": {
    "title": "Residential solar",
    "intro": "Build a rooftop system around your household bill, roof and backup needs.",
    "points": [
      "Measure unshaded roof area and inspect structure",
      "Compare on-grid and battery-backed options",
      "Check household scheme requirements on the National Portal"
    ],
    "kind": "quote",
    "group": "solar-solutions"
  },
  "solar-solutions/commercial": {
    "title": "Commercial solar",
    "intro": "Offset daytime electricity use across offices, stores and other commercial properties.",
    "points": [
      "Review working-hour loads and tariff structure",
      "Confirm roof access, approvals and installation windows",
      "Review service access and output monitoring"
    ],
    "kind": "quote",
    "group": "solar-solutions"
  },
  "solar-solutions/industrial": {
    "title": "Industrial solar",
    "intro": "Plan generation around facility processes, roof loads and demand patterns.",
    "points": [
      "Review shift loads and electrical single-line diagrams",
      "Coordinate structural and electrical checks",
      "Plan commissioning, protection and maintenance around operations"
    ],
    "kind": "quote",
    "group": "solar-solutions"
  },
  "products/solar-kits": {
    "title": "Solar kits",
    "intro": "Compare coordinated rooftop kits by system type, capacity and all included components.",
    "points": [
      "Ask for module wattage, inverter type and rated output",
      "Confirm mounting, DC protection, earthing and cable scope",
      "Request itemised warranty and commissioning responsibilities"
    ],
    "kind": "product",
    "group": "products"
  },
  "products/ev-chargers": {
    "title": "EV chargers",
    "intro": "Find a charging unit that fits your vehicle and electrical supply.",
    "points": [
      "Confirm connector standard and vehicle compatibility",
      "Ask about rated power, voltage, protection and enclosure rating",
      "Confirm installation requirements and warranty before purchase"
    ],
    "kind": "product",
    "group": "products"
  },
  "products/ev-scooters": {
    "title": "EV scooters",
    "intro": "Compare scooter specifications around your daily route, charging access and payload.",
    "points": [
      "Ask for certified range and real-world test conditions",
      "Compare battery capacity, charging time and motor rating",
      "Confirm registration, local service, warranty and quote details"
    ],
    "kind": "product",
    "group": "products"
  },
  "products/electric-induction": {
    "title": "Electric induction",
    "intro": "Select induction cooking equipment around cookware, power and installation needs.",
    "points": [
      "Confirm rated wattage, voltage and socket requirements",
      "Check cookware compatibility and temperature controls",
      "Request the specific model and written warranty terms"
    ],
    "kind": "product",
    "group": "products"
  },
  "finance/home-loan": {
    "title": "Home loan",
    "intro": "Discuss financing for a home purchase, construction or renovation.",
    "points": [
      "Lenders typically review income, existing obligations and property records",
      "Prepare identity, address, income and property documents for the lender"
    ],
    "kind": "loan",
    "group": "finance"
  },
  "finance/car-loan": {
    "title": "Car loan",
    "intro": "Discuss financing for a new or used vehicle.",
    "points": [
      "Ask the lender about vehicle age, valuation and down payment",
      "Prepare ID, income evidence and dealer quotation as applicable"
    ],
    "kind": "loan",
    "group": "finance"
  },
  "finance/personal-loan": {
    "title": "Personal loan",
    "intro": "Ask about unsecured financing and repayment terms for a personal expense.",
    "points": [
      "Lenders may review income stability, credit history and debt obligations",
      "Prepare address, income and bank records when the lender asks"
    ],
    "kind": "loan",
    "group": "finance"
  },
  "finance/business-loan": {
    "title": "Business loan",
    "intro": "Discuss finance for equipment, working capital or expansion.",
    "points": [
      "Define use of funds, operating history and repayment capacity",
      "Prepare entity documents, bank records and financial statements for the lender"
    ],
    "kind": "loan",
    "group": "finance"
  }
};
export const groupLinks=(group:string)=>Object.entries(routes).filter(([path])=>path.startsWith(group+"/"));
export const adminSections:Record<string,string>={dashboard:"Dashboard",enquiries:"All enquiries",quotations:"Quotations","site-surveys":"Site surveys","service-requests":"Service requests","loan-enquiries":"Loan enquiries",products:"Products",projects:"Projects",blog:"Blog",faqs:"FAQs",settings:"Settings"};
