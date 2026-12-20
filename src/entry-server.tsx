import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppProviders, AppRoutes, preloadRoute } from "./App";
import { buildSeoHeadHtml, getSeoMetadata } from "./lib/seo";

export async function render(url: string) {
  await preloadRoute(url);

  const appHtml = renderToString(
    <AppProviders>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </AppProviders>
  );

  const meta = getSeoMetadata(url);
  const headHtml = buildSeoHeadHtml(meta);

  return { appHtml, headHtml, meta };
}
