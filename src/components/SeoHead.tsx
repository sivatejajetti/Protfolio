import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getSeoMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";

interface SeoHeadProps {
  pathname?: string;
}

function upsertMetaTag(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href?: string) {
  const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute("href", href);
    return;
  }
  const link = document.createElement("link");
  link.setAttribute("rel", "canonical");
  link.setAttribute("href", href);
  document.head.appendChild(link);
}

function upsertJsonLd(jsonLd: Record<string, unknown> | null) {
  const existing = document.head.querySelector<HTMLScriptElement>(
    'script#seo-json-ld[type="application/ld+json"]'
  ) ?? document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');

  if (!jsonLd) {
    existing?.remove();
    return;
  }

  const serialized = JSON.stringify(jsonLd);
  if (existing) {
    existing.id = "seo-json-ld";
    existing.textContent = serialized;
    return;
  }

  const script = document.createElement("script");
  script.id = "seo-json-ld";
  script.type = "application/ld+json";
  script.textContent = serialized;
  document.head.appendChild(script);
}

const SeoHead = ({ pathname }: SeoHeadProps) => {
  const location = useLocation();
  const activePath = pathname ?? location.pathname;

  useEffect(() => {
    const meta = getSeoMetadata(activePath);
    const ogUrl = meta.canonical ?? `${SITE_URL}${activePath}`;

    document.title = meta.title;
    upsertMetaTag("name", "description", meta.description);
    upsertMetaTag("name", "robots", meta.robots);
    if (meta.keywords) {
      upsertMetaTag("name", "keywords", meta.keywords);
    }

    upsertCanonical(meta.canonical);

    upsertMetaTag("property", "og:type", meta.ogType);
    upsertMetaTag("property", "og:site_name", SITE_NAME);
    upsertMetaTag("property", "og:locale", "en_US");
    upsertMetaTag("property", "og:url", ogUrl);
    upsertMetaTag("property", "og:title", meta.title);
    upsertMetaTag("property", "og:description", meta.description);
    upsertMetaTag("property", "og:image", meta.ogImage);
    upsertMetaTag("property", "og:image:alt", meta.ogImageAlt);

    upsertMetaTag("name", "twitter:card", "summary_large_image");
    upsertMetaTag("name", "twitter:url", ogUrl);
    upsertMetaTag("name", "twitter:title", meta.title);
    upsertMetaTag("name", "twitter:description", meta.description);
    upsertMetaTag("name", "twitter:image", meta.ogImage);
    upsertMetaTag("name", "twitter:image:alt", meta.ogImageAlt);

    upsertJsonLd(meta.jsonLd);
  }, [activePath]);

  return null;
};

export default SeoHead;
