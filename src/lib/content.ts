import {
  Home,
  Building2,
  Factory,
  Wrench,
  Cctv,
  Ruler,
  Clock,
  ShieldCheck,
  Receipt,
  BadgeCheck,
  Sparkles,
  Headphones,
} from "lucide-react";
import campionSchoolExterior from "@/assets/projects/campion-school/campion-school-exterior.webp";
import enrichBrandLogo from "@/assets/projects/enrich-salon/enrich-brand-logo.png";
import enrichSalonInterior01 from "@/assets/projects/enrich-salon/salon-interior-01.jpg";
import enrichSalonInterior02 from "@/assets/projects/enrich-salon/salon-interior-02.jpg";
import enrichSalonInterior03 from "@/assets/projects/enrich-salon/salon-interior-03.jpg";
import enrichSalonCorridor from "@/assets/projects/enrich-salon/salon-interior-corridor.jpg";
import enrichSalonStoreInterior from "@/assets/projects/enrich-salon/salon-store-interior.webp";
import enrichSalonStorefront from "@/assets/projects/enrich-salon/salon-storefront.jpg";
import enrichSalonStylingStation from "@/assets/projects/enrich-salon/salon-styling-station.jpg";
import enrichTandonMall from "@/assets/projects/enrich-salon/tandon-mall-andheri-east.avif";
import enrichThakurVillage01 from "@/assets/projects/enrich-salon/thakur-village-01.avif";
import enrichThakurVillage02 from "@/assets/projects/enrich-salon/thakur-village-02.avif";
import enrichThakurVillage03 from "@/assets/projects/enrich-salon/thakur-village-03.avif";
import enrichThakurVillage04 from "@/assets/projects/enrich-salon/thakur-village-04.avif";
import enrichThakurVillage05 from "@/assets/projects/enrich-salon/thakur-village-05.avif";
import fortuneHeightsExterior from "@/assets/projects/fortune-heights/fortune-heights-exterior.jpg";
import fortuneHeightsExterior01 from "@/assets/projects/fortune-heights/fortune-heights-exterior-01.avif";
import fortuneHeightsInterior02 from "@/assets/projects/fortune-heights/fortune-heights-interior-02.avif";
import fortuneHeightsLivingRoom from "@/assets/projects/fortune-heights/fortune-heights-living-room.jpg";
import sanjarGroupLogo from "@/assets/projects/one-world-by-sanjar/sanjar-group-logo.jpg";
import oneWorldBuilding from "@/assets/projects/one-world-by-sanjar/one-world-building.jpg";
import oneWorldCorridor from "@/assets/projects/one-world-by-sanjar/one-world-corridor.jpg";
import oneWorldLobby from "@/assets/projects/one-world-by-sanjar/one-world-lobby.jpg";
import srvChemburClinic from "@/assets/projects/srv-hospital/srv-chembur-clinic.jpg";
import srvChemburWard from "@/assets/projects/srv-hospital/srv-chembur-ward.jpg";
import srvHospitalEntrance from "@/assets/projects/srv-hospital/srv-hospital-entrance.jpg";
import srvHospitalExterior from "@/assets/projects/srv-hospital/srv-hospital-exterior.jpg";
import srvHospitalGoregaon2015 from "@/assets/projects/srv-hospital/srv-hospital-goregaon-2015.avif";
import srvHospitalOperatingRoom from "@/assets/projects/srv-hospital/srv-hospital-operating-room.jpg";
import srvHospitalProfile2017 from "@/assets/projects/srv-hospital/srv-hospital-profile-2017.jpg";
import srvHospitalReception from "@/assets/projects/srv-hospital/srv-hospital-reception.png";
import srvHospitalWard from "@/assets/projects/srv-hospital/srv-hospital-ward.jpg";

export function serviceAnchor(title: string) {
  return `service-${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}`;
}

export const services = [
  {
    icon: Home,
    title: "Homes & Apartments",
    text: "House wiring, complete rewiring, switchboards, fans, lights, inverters, and fittings — safe, neat installations for new homes and old ones.",
  },
  {
    icon: Building2,
    title: "Shops & Offices",
    text: "Wiring and electrical fit-outs for offices, retail shops, and showrooms — lighting layouts, distribution boards, and clean cable management.",
  },
  {
    icon: Ruler,
    title: "CAD Drawings",
    text: "Clear electrical CAD drawings for lighting layouts, wiring routes, and project plans — prepared to support coordination and on-site installation.",
  },
  {
    icon: Factory,
    title: "Industrial & Factory",
    text: "Industrial installations, panel boards, machinery wiring, and heavy-load connections built to handle demanding environments.",
  },
  {
    icon: Wrench,
    title: "Repairs & Maintenance",
    text: "Fast fault-finding and repairs — tripping circuits, dead sockets, flickering lights — with maintenance plans to keep everything running.",
  },
  {
    icon: Cctv,
    title: "AC Points & CCTV",
    text: "AC wiring and mounting points, CCTV camera installation, and structured cabling for security and comfort.",
  },
];

export type ProjectGradient = "orange" | "gray" | "purple" | "green" | "blue";

export type Project = {
  img: string;
  images: string[];
  cardImages?: string[];
  title: string;
  location?: string;
  year?: number;
  yearLabel?: string;
  description?: string;
  highlight?: string;
  locationsHeading?: string;
  locations?: { name: string; location: string; year: number; note?: string }[];
  cat: string;
  gradient: ProjectGradient;
};

const sanjarCardImages = [oneWorldLobby, oneWorldCorridor, oneWorldBuilding];
const sanjarImages = [oneWorldLobby, sanjarGroupLogo, oneWorldCorridor, oneWorldBuilding];
const fortuneHeightsImages = [
  fortuneHeightsExterior,
  fortuneHeightsExterior01,
  fortuneHeightsInterior02,
  fortuneHeightsLivingRoom,
];
const enrichCardImages = [
  enrichSalonStorefront,
  enrichSalonStoreInterior,
  enrichSalonStylingStation,
  enrichSalonInterior01,
  enrichSalonInterior02,
  enrichSalonInterior03,
  enrichSalonCorridor,
  enrichTandonMall,
  enrichThakurVillage01,
  enrichThakurVillage02,
  enrichThakurVillage03,
  enrichThakurVillage04,
  enrichThakurVillage05,
];
const enrichImages = [
  enrichSalonStorefront,
  enrichBrandLogo,
  enrichSalonStoreInterior,
  enrichSalonStylingStation,
  enrichSalonInterior01,
  enrichSalonInterior02,
  enrichSalonInterior03,
  enrichSalonCorridor,
  enrichTandonMall,
  enrichThakurVillage01,
  enrichThakurVillage02,
  enrichThakurVillage03,
  enrichThakurVillage04,
  enrichThakurVillage05,
];
const srvHospitalImages = [
  srvHospitalGoregaon2015,
  srvHospitalProfile2017,
  srvChemburClinic,
  srvChemburWard,
  srvHospitalEntrance,
  srvHospitalExterior,
  srvHospitalReception,
  srvHospitalWard,
  srvHospitalOperatingRoom,
];

export const projects: Project[] = [
  {
    img: campionSchoolExterior,
    images: [campionSchoolExterior],
    title: "Campion School",
    location: "Mumbai",
    year: 2025,
    description: "Project photo from Campion School, Mumbai.",
    cat: "Commercial Fit-Outs",
    gradient: "blue",
  },
  {
    img: oneWorldLobby,
    cardImages: sanjarCardImages,
    images: sanjarImages,
    title: "One World by Sanjar",
    location: "Malad",
    year: 2024,
    description: "Project images from One World by Sanjar, Malad.",
    cat: "Residential Wiring",
    gradient: "blue",
  },
  {
    img: fortuneHeightsExterior,
    cardImages: fortuneHeightsImages,
    images: fortuneHeightsImages,
    title: "Fortune Heights",
    location: "Kandivali",
    year: 2024,
    description: "Project photos supplied for Fortune Heights.",
    cat: "Residential Wiring",
    gradient: "green",
  },
  {
    img: enrichSalonStorefront,
    cardImages: enrichCardImages,
    images: enrichImages,
    title: "Enrich Salon",
    location: "Mumbai",
    description: "Electrical work across six Enrich Salon outlets and the head office.",
    highlight: "We work on 6+ outlets",
    locationsHeading: "Outlets & head office",
    locations: [
      { name: "Elco Market", location: "Bandra", year: 2016 },
      { name: "Enrich Salon Head Office", location: "Chakala, Andheri", year: 2017 },
      { name: "Tandon Mall", location: "Andheri", year: 2018 },
      { name: "Thakur Village", location: "Kandivali East", year: 2018 },
      { name: "Churchgate", location: "Churchgate", year: 2018 },
      { name: "Sion Circle", location: "Sion", year: 2019 },
      { name: "Hiranandani Garden", location: "Powai", year: 2021 },
    ],
    cat: "Commercial Fit-Outs",
    gradient: "orange",
  },
  {
    img: srvHospitalGoregaon2015,
    cardImages: srvHospitalImages,
    images: srvHospitalImages,
    title: "SRV Hospital",
    location: "Goregaon & Tilak Nagar, Chembur",
    yearLabel: "2015–2020",
    description: "Electrical project work at SRV Hospital in Goregaon and Tilak Nagar, Chembur.",
    locationsHeading: "Hospital locations",
    locations: [
      { name: "SRV Hospital", location: "Goregaon", year: 2015 },
      { name: "SRV Hospital", location: "Tilak Nagar, Chembur", year: 2020 },
    ],
    cat: "Commercial Fit-Outs",
    gradient: "gray",
  },
];

export const whyUs = [
  {
    i: Clock,
    t: "On-Time, Every Time",
    d: "We arrive when we say we will, and finish when we promise.",
  },
  {
    i: ShieldCheck,
    t: "Licensed & Insured",
    d: "Qualified electricians and full insurance for your peace of mind.",
  },
  {
    i: Receipt,
    t: "Transparent Pricing",
    d: "Written quotes upfront. What we quote is what you pay.",
  },
  { i: BadgeCheck, t: "Quality Materials", d: "ISI-marked and branded components only." },
  {
    i: Sparkles,
    t: "Clean Workmanship",
    d: "We respect your space and leave it tidy after every job.",
  },
  {
    i: Headphones,
    t: "After-Job Support",
    d: "Questions or an issue after the work? We're one call away.",
  },
];

export const aboutPoints = [
  {
    title: "Personal oversight",
    description: "We stay closely involved from the first site visit to the final inspection.",
  },
  {
    title: "Licensed professionals",
    description: "Our electricians are fully licensed and trained in the latest safety standards.",
  },
  {
    title: "Reliable materials",
    description: "We use quality products from trusted brands, with no shortcuts.",
  },
];

export const workTypes = [
  "Home Wiring",
  "Shop or Office",
  "Industrial",
  "Repair & Maintenance",
  "Other",
];

export const faqs = [
  {
    q: "How do I get a quote for my electrical project?",
    a: "Use the Contact page form or call us directly at +91-62615-74903. Share your location, work type, and requirements—most residential and commercial jobs receive a clear written quote the same day.",
  },
  {
    q: "Which areas do S.N Enterprises serve?",
    a: "We are based in Vasai-Virar (Palghar) and execute residential, commercial, hospital, school, and industrial electrical projects across Vasai-Virar, Mumbai, and the wider Mumbai Metropolitan Region.",
  },
  {
    q: "Do you use certified and ISI-marked materials?",
    a: "Yes. Every installation uses ISI-marked wires, switchgear, MCBs, and trusted branded components—with proper earthing and load balancing for long-term safety.",
  },
  {
    q: "Can you handle complete home rewiring as well as small repairs?",
    a: "Yes. Our licensed electricians handle everything from tripping circuits, dead sockets, and AC points to full flat rewiring, showroom fit-outs, CAD electrical drawings, and industrial control panels.",
  },
  {
    q: "Do you provide support after the work is completed?",
    a: "Yes. We inspect and test every circuit before handover and remain one phone call away if you need follow-up adjustments or maintenance.",
  },
];
