import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const ssrDir = path.join(rootDir, "dist-ssr");

const ROUTES = [
  { url: "/", outFile: path.join(distDir, "index.html") },
  { url: "/graphify", outFile: path.join(distDir, "graphify", "index.html") },
  { url: "/resume", outFile: path.join(distDir, "resume", "index.html") },
  { url: "/admin", outFile: path.join(distDir, "admin", "index.html") },
  { url: "/404", outFile: path.join(distDir, "404.html") },
];

const SEO_BLOCK_REGEX = /<!-- seo-head:start -->[\s\S]*?<!-- seo-head:end -->/;

async function prerender() {
  const templatePath = path.join(distDir, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Client build template not found at ${templatePath}`);
  }
  const template = fs.readFileSync(templatePath, "utf-8");

  const ssrEntryPath = path.join(ssrDir, "entry-server.js");
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error(`SSR entry bundle not found at ${ssrEntryPath}`);
  }

  const { render } = await import(pathToFileURL(ssrEntryPath).href);

  for (const { url, outFile } of ROUTES) {
    const { appHtml, headHtml } = await render(url);

    if (!SEO_BLOCK_REGEX.test(template)) {
      throw new Error("Missing <!-- seo-head:start --> ... <!-- seo-head:end --> markers in index.html");
    }

    if (!template.includes('<div id="root"></div>')) {
      throw new Error('Missing <div id="root"></div> placeholder in index.html');
    }

    const html = template
      .replace(
        SEO_BLOCK_REGEX,
        `<!-- seo-head:start -->\n    ${headHtml}\n    <!-- seo-head:end -->`
      )
      .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html, "utf-8");
    console.log(`[prerender] Generated ${path.relative(rootDir, outFile)} for ${url}`);
  }

  fs.rmSync(ssrDir, { recursive: true, force: true });
}

prerender().catch((err) => {
  console.error("[prerender] Failed:", err);
  process.exit(1);
});
