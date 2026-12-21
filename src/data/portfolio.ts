export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  description: string;
  longDescription: string;
  highlights: string[];
  architecture: string;
  tech: string[];
  github?: string;
  live?: string;
  image: string;
  metrics: { label: string; value: string }[];
  visible?: boolean;
  sortOrder?: number;
}

export interface SectionVisibility {
  hero: boolean;
  projects: boolean;
  about: boolean;
  skills: boolean;
  experience: boolean;
  education: boolean;
  contact: boolean;
  graphify: boolean;
  resume: boolean;
}

export type SectionKey = keyof SectionVisibility;

export const DEFAULT_VISIBILITY: SectionVisibility = {
  hero: true,
  projects: true,
  about: true,
  skills: true,
  experience: true,
  education: true,
  contact: true,
  graphify: true,
  resume: true,
};

export interface SkillGroup {
  index: string;
  title: string;
  summary: string;
  items: string[];
}

export interface TimelineEntry {
  type: string;
  title: string;
  organization: string;
  period: string;
  description: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  description: string;
  current: boolean;
}

export const PROFILE = {
  name: "Teja Jetti",
  firstName: "Teja",
  lastName: "Jetti",
  role: "AI Developer & Full Stack Engineer",
  location: "Andhra Pradesh, IN",
  timeZone: "Asia/Kolkata",
  email: "sivatejajetti@gmail.com",
  tagline:
    "AI & Full Stack Engineer based in India. Building intelligent systems, computer vision workflows, and sharp web software.",
  bioParagraphs: [
    "Teja Jetti is an AI Developer and MERN Stack Engineer pursuing his B.Tech in Computer Science and Engineering (Artificial Intelligence). He focuses on bridging applied machine learning models with clean, responsive web architectures.",
    "From real-time computer vision pipelines and LLM integrations to full-stack TypeScript applications, his work prioritizes practical engineering, crisp interfaces, and reliable cloud deployment."
  ],
  pillars: ["AI ENGINEERING", "FULL STACK SYSTEMS", "COMPUTER VISION"],
  socials: [
    { label: "GitHub", href: "https://github.com/sivatejajetti", handle: "@sivatejajetti" },
    { label: "LinkedIn", href: "https://linkedin.com/in/teja-jetti-970158353", handle: "teja-jetti" },
    { label: "Instagram", href: "https://instagram.com/t3ja_j", handle: "@t3ja_j" },
    { label: "YouTube", href: "https://youtube.com/@sivatejajetti", handle: "@sivatejajetti" }
  ],
  /**
   * Optional Web3Forms access key. If left empty, the contact form cleanly falls back
   * to opening a pre-filled email draft via mailto: while letting visitors copy the address.
   * Set VITE_WEB3FORMS_KEY in .env to enable direct background form delivery.
   */
  web3formsKey: import.meta.env.VITE_WEB3FORMS_KEY as string | undefined
};

export const PROJECTS: ProjectItem[] = [
  {
    id: "vitalme",
    number: "01",
    title: "VitalMe",
    subtitle: "AI Fitness Telemetry & Vision Hub",
    year: "2026",
    category: "AI + Health Tech",
    description:
      "End-to-end fitness telemetry hub syncing Google Fit wearable metrics with Gemini AI coaching and real-time computer vision rep validation.",
    longDescription:
      "VitalMe is a comprehensive fitness platform connected with the Google Fit REST API for wearable health metrics. Features include an intelligent Gemini AI health chatbot, sleep and task telemetry dashboards, and an automated computer vision pushup validation system powered by YOLO and MediaPipe.",
    highlights: [
      "Real-time pushup form & rep counting via MediaPipe pose landmarks and YOLO vision pipelines",
      "Wearable step, heart rate, and sleep synchronization via Google Fit REST APIs",
      "Contextual Gemini AI health coaching backed by MongoDB telemetry logs"
    ],
    architecture: "React Client -> Node/Express API -> MongoDB + Google Fit OAuth + Gemini & MediaPipe",
    tech: ["React", "Node.js", "MongoDB", "Google Fit API", "Gemini AI", "MediaPipe"],
    github: "https://github.com/mrsivateja/VitalMe",
    live: "https://vitalme.vercel.app",
    image: "/vitalme.png",
    metrics: [
      { label: "Status", value: "Deployed" },
      { label: "Vision", value: "MediaPipe + YOLO" },
      { label: "Stack", value: "MERN + Gemini" }
    ]
  },
  {
    id: "mrcypher",
    number: "02",
    title: "Mr.Cypher",
    subtitle: "Interactive Cryptography & Security Sandbox",
    year: "2026",
    category: "Security + Tooling",
    description:
      "Browser-based cryptography playground and ethical hacking sandbox simulating classical ciphers, AES/DES pipelines, and interactive cracking challenges.",
    longDescription:
      "Mr.Cypher is an interactive cryptographic tool that visualizes encoding, decoding, and crack-simulation processes. It supports classical algorithms like Caesar, Vigenère, and Playfair alongside modern standards (AES, DES) and key hash functions (MD5, SHA-256), complete with a virtual console.",
    highlights: [
      "Step-by-step cipher visualization across Caesar, Vigenère, Playfair, AES, and DES",
      "Built-in hash generator and verification suite for MD5 and SHA-256",
      "Interactive virtual terminal console for timed ethical cracking exercises"
    ],
    architecture: "TypeScript SPA -> Client-side CryptoJS Engine -> Virtual Console State Machine",
    tech: ["React", "TypeScript", "Tailwind CSS", "CryptoJS", "Framer Motion"],
    github: "https://github.com/sivatejajetti/Mr.Cypher",
    live: "https://mrcypher.vercel.app",
    image: "/mrcypher.png",
    metrics: [
      { label: "Status", value: "Deployed" },
      { label: "Ciphers", value: "Classical + AES/DES" },
      { label: "Runtime", value: "100% Client-Side" }
    ]
  },
  {
    id: "college360",
    number: "03",
    title: "College360",
    subtitle: "Geofenced University ERP & Campus AI",
    year: "2025",
    category: "Full Stack ERP",
    description:
      "AI-powered academic operations ERP platform featuring coordinate-verified geofencing classroom attendance, RBAC, and campus assistance.",
    longDescription:
      "College360 is a university operations ERP platform built to digitize academic processes. It implements multi-tenant Role-Based Access Control, coordinate-verified geofencing classroom attendance, digital academic ID generation, and an automated Gemini AI student support assistant.",
    highlights: [
      "Multi-role RBAC separating student, faculty, and administrative operations",
      "Geofenced coordinate verification preventing proxy classroom attendance",
      "Interactive attendance trend charts with Recharts and Gemini campus assistant"
    ],
    architecture: "React + Recharts UI -> Node.js REST Services -> SQLite3 + Geofence Validator + Gemini AI",
    tech: ["React", "Node.js", "SQLite3", "Gemini AI", "Recharts", "Framer Motion"],
    github: "https://github.com/sandeep2409-gitch/college360",
    image: "/college360.png",
    metrics: [
      { label: "Domain", value: "Campus ERP" },
      { label: "Auth", value: "Multi-Tenant RBAC" },
      { label: "Database", value: "SQLite3" }
    ]
  },
  {
    id: "farmdirect",
    number: "04",
    title: "Farm Direct",
    subtitle: "D2C Agriculture Portal & Crop Vision",
    year: "2025",
    category: "Next.js + Computer Vision",
    description:
      "Direct-to-consumer agriculture marketplace combining YOLO11 crop grading, voice-driven navigation, and KisanGPT routed via NVIDIA NIM.",
    longDescription:
      "Farm Direct is a Next.js 15 agriculture portal enabling direct farmer-to-consumer sales. It integrates a voice command interface, YOLO11-based crop health and grading analysis, a KisanGPT assistant routed via NVIDIA NIM, and local SQLite persistence.",
    highlights: [
      "Automated crop quality grading and bounding-box inspection via custom YOLO11",
      "Voice-first agricultural storefront tailored for accessible field usage",
      "KisanGPT agronomy assistant powered by LLM inference on NVIDIA NIM"
    ],
    architecture: "Next.js 15 App Router (React 19) -> YOLO11 Vision + NVIDIA NIM LLM -> SQLite",
    tech: ["Next.js 15", "React 19", "YOLO11", "NVIDIA NIM", "SQLite", "Tailwind CSS"],
    github: "https://github.com/sivatejajetti/FarmDirect",
    live: "https://tejafarmdirect.vercel.app",
    image: "/farmdirect.png",
    metrics: [
      { label: "Status", value: "Deployed" },
      { label: "Vision", value: "YOLO11 Grading" },
      { label: "LLM", value: "NVIDIA NIM" }
    ]
  }
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: "01",
    title: "Languages & Core",
    summary: "Typed application logic, systems fundamentals, and structured querying.",
    items: ["TypeScript", "JavaScript", "Python", "Java", "C", "SQL", "HTML5", "CSS3"]
  },
  {
    index: "02",
    title: "Frontend & Motion",
    summary: "Declarative interfaces, responsive grids, data visualization, and choreography.",
    items: ["React", "Next.js 15", "Tailwind CSS", "Framer Motion", "Recharts", "Vite"]
  },
  {
    index: "03",
    title: "Backend & Data",
    summary: "REST APIs, role-based access workflows, relational and document storage.",
    items: ["Node.js", "Express", "MongoDB", "SQLite3", "REST APIs", "OAuth"]
  },
  {
    index: "04",
    title: "AI, Vision & Cloud",
    summary: "Applied LLM orchestration, edge/vision models, and production deployment.",
    items: ["Gemini AI", "YOLO11", "MediaPipe", "NVIDIA NIM", "Computer Vision", "Vercel", "Git"]
  }
];

export const EXPERIENCE: TimelineEntry[] = [
  {
    type: "Internship",
    title: "Ethical Hacking Virtual Intern",
    organization: "EduSkills Foundation",
    period: "Mar 2026",
    description:
      "Conducted security assessments, vulnerability analysis, and cryptographic modeling across network configurations and defensive workflows."
  },
  {
    type: "Certification",
    title: "EduSkills Ethical Hacking Certification",
    organization: "EduSkills Foundation",
    period: "Mar 2026",
    description:
      "Completed structured training in penetration testing fundamentals, network defense protocols, and applied data encryption."
  },
  {
    type: "Hackathons",
    title: "Full Stack & AI Innovator",
    organization: "College Hackathons & Team Builds",
    period: "2025 — 2026",
    description:
      "Built timed full-stack prototypes including Farm Direct (voice UI, YOLO11 crop grading) and College360 (coordinate geofenced ERP)."
  },
  {
    type: "Shipping",
    title: "Deployed Production Web Utilities",
    organization: "Independent Engineering",
    period: "2024 — 2026",
    description:
      "Architected and shipped VitalMe (Google Fit + Gemini + MediaPipe vision telemetry) and Mr.Cypher (interactive cryptography sandbox)."
  }
];

export const EDUCATION: EducationEntry[] = [
  {
    degree: "B.Tech in Computer Science & Engineering (Artificial Intelligence)",
    institution: "Pydah College of Engineering (Autonomous)",
    period: "2024 — 2028",
    description:
      "Focusing on artificial intelligence, data structures, algorithms, and full-stack software architecture.",
    current: true
  },
  {
    degree: "Higher Secondary (12th, PCM + Computer Science)",
    institution: "Pragathi Junior College",
    period: "2022 — 2024",
    description: "Completed science stream foundation with Computer Science specialization.",
    current: false
  },
  {
    degree: "Secondary School Certificate (10th)",
    institution: "Lutheran English Medium School",
    period: "2022",
    description: "Completed secondary education with distinction.",
    current: false
  }
];

export const PRINCIPLES = [
  {
    code: "01",
    title: "Clean Systems",
    description: "Maintainable, typed architectures designed to scale cleanly from prototype to production."
  },
  {
    code: "02",
    title: "Applied AI",
    description: "Integrating vision models and LLMs where they solve tangible real-world workflows."
  },
  {
    code: "03",
    title: "Editorial Craft",
    description: "Interfaces stripped of noise—obsessing over typography, rhythm, and tactile feedback."
  },
  {
    code: "04",
    title: "Fast Iteration",
    description: "Shipping working software quickly, testing assumptions, and refining every detail."
  }
];
