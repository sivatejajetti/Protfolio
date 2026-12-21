import { EDUCATION, EXPERIENCE, PROFILE, PROJECTS, SKILL_GROUPS } from "@/data/portfolio";

export const SITE_URL = "https://tejajetti.me";
export const SITE_NAME = "Teja Jetti";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/teja-hero.jpg`;

export interface SeoMetadata {
  title: string;
  description: string;
  canonical?: string;
  robots: string;
  ogType: "website" | "profile";
  ogImage: string;
  ogImageAlt: string;
  keywords?: string;
  jsonLd: Record<string, unknown> | null;
}

const KNOWN_SKILLS = Array.from(
  new Set([
    "Artificial Intelligence",
    "Computer Vision",
    "Full Stack Engineering",
    ...SKILL_GROUPS.flatMap((group) => group.items),
  ])
);

const buildPersonSchema = () => ({
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: PROFILE.name,
  givenName: PROFILE.firstName,
  familyName: PROFILE.lastName,
  url: `${SITE_URL}/`,
  image: {
    "@type": "ImageObject",
    url: DEFAULT_OG_IMAGE,
    width: 1024,
    height: 1024,
    caption: `${PROFILE.name} — ${PROFILE.role}`,
  },
  email: `mailto:${PROFILE.email}`,
  jobTitle: PROFILE.role,
  description: PROFILE.bioParagraphs.join(" "),
  address: {
    "@type": "PostalAddress",
    addressRegion: "Andhra Pradesh",
    addressCountry: "IN",
  },
  worksFor: {
    "@type": "Organization",
    name: "Independent",
  },
  alumniOf: EDUCATION.map((edu) => ({
    "@type": "EducationalOrganization",
    name: edu.institution,
  })),
  hasCredential: EXPERIENCE.filter((exp) => exp.type === "Certification").map((cert) => ({
    "@type": "EducationalOccupationalCredential",
    name: cert.title,
    description: cert.description,
    recognizedBy: {
      "@type": "Organization",
      name: cert.organization,
    },
  })),
  knowsAbout: KNOWN_SKILLS,
  sameAs: PROFILE.socials.map((s) => s.href),
});

const buildProjectsSchema = () => ({
  "@type": "ItemList",
  "@id": `${SITE_URL}/#projects`,
  name: "Selected Software & AI Engineering Projects by Teja Jetti",
  numberOfItems: PROJECTS.length,
  itemListElement: PROJECTS.map((project, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "SoftwareApplication",
      name: project.title,
      headline: project.subtitle,
      description: project.longDescription,
      applicationCategory: project.category,
      operatingSystem: "Web",
      datePublished: project.year,
      url: project.live ?? project.github ?? `${SITE_URL}/#projects`,
      image: `${SITE_URL}${project.image}`,
      keywords: project.tech.join(", "),
      featureList: project.highlights,
      ...(project.github ? { codeRepository: project.github } : {}),
      author: {
        "@id": `${SITE_URL}/#person`,
      },
    },
  })),
});

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  const clean = pathname.split("?")[0].split("#")[0];
  if (clean === "/") return "/";
  return clean.replace(/\/+$/, "") || "/";
}

export function getSeoMetadata(pathname: string): SeoMetadata {
  const path = normalizePathname(pathname);

  if (path === "/") {
    return {
      title: "Teja Jetti | Full Stack Developer & AI Engineer",
      description:
        "Teja Jetti is a Full Stack Developer and AI Engineer from India, building modern web applications, AI-powered solutions, and scalable digital products using React, Node.js, TypeScript, and Python.",
      canonical: `${SITE_URL}/`,
      robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: "Portrait of Teja Jetti, AI Developer & Full Stack Engineer",
      keywords:
        "Teja Jetti, AI Developer, Full Stack Engineer, MERN Stack, React, Next.js, Node.js, Computer Vision, YOLO11, MediaPipe, Gemini AI, Portfolio, India",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            url: `${SITE_URL}/`,
            name: SITE_NAME,
            alternateName: ["tejajetti.me", "Teja Jetti Portfolio"],
            description:
              "Editorial portfolio of Teja Jetti — AI Developer & Full Stack Engineer.",
            inLanguage: "en",
            author: { "@id": `${SITE_URL}/#person` },
          },
          {
            "@type": "ProfilePage",
            "@id": `${SITE_URL}/#profilepage`,
            url: `${SITE_URL}/`,
            name: "Teja Jetti — AI Developer & Full Stack Engineer",
            isPartOf: { "@id": `${SITE_URL}/#website` },
            mainEntity: { "@id": `${SITE_URL}/#person` },
            about: { "@id": `${SITE_URL}/#person` },
            inLanguage: "en",
          },
          buildPersonSchema(),
          buildProjectsSchema(),
        ],
      },
    };
  }

  if (path === "/graphify") {
    return {
      title: "Graphify — Interactive Skill & Project Architecture | Teja Jetti",
      description:
        "Interactive dependency graph connecting Teja Jetti's AI, computer vision, cryptography, and full-stack projects to core engineering capabilities with live GitHub telemetry.",
      canonical: `${SITE_URL}/graphify`,
      robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: "Graphify — Interactive skill and project architecture graph by Teja Jetti",
      keywords:
        "Teja Jetti, Graphify, Dependency Graph, Skill Matrix, GitHub Telemetry, AI Architecture, Full Stack Engineering",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            "@id": `${SITE_URL}/graphify#webpage`,
            url: `${SITE_URL}/graphify`,
            name: "Graphify — Interactive Skill & Project Architecture | Teja Jetti",
            description:
              "Interactive dependency graph connecting shipped applications to core engineering capabilities paired with live GitHub telemetry.",
            isPartOf: { "@id": `${SITE_URL}/#website` },
            about: { "@id": `${SITE_URL}/#person` },
            breadcrumb: { "@id": `${SITE_URL}/graphify#breadcrumb` },
            inLanguage: "en",
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${SITE_URL}/graphify#breadcrumb`,
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: `${SITE_URL}/`,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Graphify",
                item: `${SITE_URL}/graphify`,
              },
            ],
          },
        ],
      },
    };
  }

  if (path === "/resume") {
    return {
      title: "Resume — Teja Jetti | AI Developer & Full Stack Engineer",
      description:
        "Printable resume and curriculum vitae of Teja Jetti: AI & Full Stack Engineering projects (VitalMe, Mr.Cypher, College360, Farm Direct), skills, EduSkills ethical hacking internship, and B.Tech CSE (AI) education.",
      canonical: `${SITE_URL}/resume`,
      robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      ogType: "profile",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: "Resume of Teja Jetti — AI Developer & Full Stack Engineer",
      keywords:
        "Teja Jetti Resume, Teja Jetti CV, AI Developer Resume, Full Stack Engineer Resume, MERN Stack, Computer Vision",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "ProfilePage",
            "@id": `${SITE_URL}/resume#webpage`,
            url: `${SITE_URL}/resume`,
            name: "Resume — Teja Jetti | AI Developer & Full Stack Engineer",
            isPartOf: { "@id": `${SITE_URL}/#website` },
            mainEntity: { "@id": `${SITE_URL}/#person` },
            breadcrumb: { "@id": `${SITE_URL}/resume#breadcrumb` },
            inLanguage: "en",
          },
          buildPersonSchema(),
          {
            "@type": "BreadcrumbList",
            "@id": `${SITE_URL}/resume#breadcrumb`,
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: `${SITE_URL}/`,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Resume",
                item: `${SITE_URL}/resume`,
              },
            ],
          },
        ],
      },
    };
  }

  if (path === "/admin") {
    return {
      title: "Admin Panel | Teja Jetti",
      description: "Protected portfolio content and visibility management console.",
      canonical: undefined,
      robots: "noindex, nofollow",
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: "Teja Jetti Portfolio Admin",
      jsonLd: null,
    };
  }

  return {
    title: "404 — Page Not Found | Teja Jetti",
    description: "The requested page on Teja Jetti's portfolio could not be found.",
    canonical: undefined,
    robots: "noindex, nofollow",
    ogType: "website",
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: "Teja Jetti Portfolio",
    jsonLd: null,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function serializeJsonLd(jsonLd: Record<string, unknown>): string {
  return JSON.stringify(jsonLd).replace(/</g, "\\u003c");
}

export function buildSeoHeadHtml(meta: SeoMetadata): string {
  const ogUrl = meta.canonical ?? `${SITE_URL}/`;
  const lines: string[] = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`,
  ];

  if (meta.keywords) {
    lines.push(`<meta name="keywords" content="${escapeHtml(meta.keywords)}" />`);
  }

  if (meta.canonical) {
    lines.push(`<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`);
  }

  lines.push(
    `<meta property="og:type" content="${escapeHtml(meta.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:url" content="${escapeHtml(ogUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.ogImage)}" />`,
    `<meta property="og:image:width" content="1024" />`,
    `<meta property="og:image:height" content="1024" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:url" content="${escapeHtml(ogUrl)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />`
  );

  if (meta.jsonLd) {
    lines.push(
      `<script id="seo-json-ld" type="application/ld+json">${serializeJsonLd(meta.jsonLd)}</script>`
    );
  }

  return lines.join("\n    ");
}
