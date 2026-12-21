import { ComponentType, lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SeoHead from "@/components/SeoHead";
import { PortfolioProvider } from "@/context/PortfolioContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { normalizePathname } from "./lib/seo";

function preloadableLazy<T extends ComponentType<Record<string, never>>>(
  importer: () => Promise<{ default: T }>
) {
  let LoadedComponent: T | null = null;
  const LazyComponent = lazy(async () => {
    const mod = await importer();
    LoadedComponent = mod.default;
    return mod;
  });

  const Wrapper = (props: Record<string, never>) => {
    if (LoadedComponent) {
      return <LoadedComponent {...props} />;
    }
    return <LazyComponent {...props} />;
  };

  return {
    Component: Wrapper,
    preload: async () => {
      if (!LoadedComponent) {
        const mod = await importer();
        LoadedComponent = mod.default;
      }
    },
  };
}

const graphifyRoute = preloadableLazy(() => import("./pages/Graphify"));
const resumeRoute = preloadableLazy(() => import("./pages/Resume"));
const adminRoute = preloadableLazy(() => import("./pages/Admin"));

const Graphify = graphifyRoute.Component;
const Resume = resumeRoute.Component;
const Admin = adminRoute.Component;

export async function preloadRoute(pathname: string): Promise<void> {
  const path = normalizePathname(pathname);
  if (path === "/graphify") {
    await graphifyRoute.preload();
  } else if (path === "/resume") {
    await resumeRoute.preload();
  } else if (path === "/admin") {
    await adminRoute.preload();
  }
}

const RouteFallback = () => (
  <div className="min-h-screen bg-background text-foreground flex items-center justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
    Loading...
  </div>
);

export const AppProviders = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <PortfolioProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {children}
      </TooltipProvider>
    </PortfolioProvider>
  </ThemeProvider>
);

export const AppRoutes = () => (
  <>
    <SeoHead />
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/graphify" element={<Graphify />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/admin" element={<Admin />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </>
);

const App = () => (
  <AppProviders>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AppProviders>
);

export default App;
