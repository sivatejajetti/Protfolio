import { describe, it, expect, beforeAll, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { PROJECTS, PROFILE, SKILL_GROUPS } from "@/data/portfolio";
import { buildSeoHeadHtml, getSeoMetadata, SITE_URL } from "@/lib/seo";
import { PortfolioProvider } from "@/context/PortfolioContext";
import SeoHead from "@/components/SeoHead";
import Hero from "@/components/portfolio/Hero";
import Navbar from "@/components/portfolio/Navbar";
import Projects from "@/components/portfolio/Projects";
import Footer from "@/components/portfolio/Footer";
import Index from "@/pages/Index";
import Admin from "@/pages/Admin";

beforeAll(() => {
  class IntersectionObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, "IntersectionObserver", {
    writable: true,
    value: IntersectionObserverMock,
  });

  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, "ResizeObserver", {
    writable: true,
    value: ResizeObserverMock,
  });

  if (typeof window.localStorage?.getItem !== "function") {
    const store = new Map<string, string>();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, String(value));
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
        clear: () => {
          store.clear();
        },
      },
    });
  }
});

beforeEach(() => {
  window.localStorage?.clear?.();
});

afterEach(() => {
  vi.useRealTimers();
});

const renderWithProviders = (ui: React.ReactElement, initialEntries = ["/"]) =>
  render(
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <PortfolioProvider>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </PortfolioProvider>
    </ThemeProvider>
  );

describe("Portfolio data & components", () => {
  it("exposes structured portfolio data without placeholder cards", () => {
    expect(PROJECTS.length).toBeGreaterThanOrEqual(4);
    expect(SKILL_GROUPS.length).toBe(4);
    expect(PROFILE.email).toContain("@");
    PROJECTS.forEach((p) => {
      expect(p.image).not.toContain("placeholder");
      expect(p.tech.length).toBeGreaterThan(0);
    });
  });

  it("renders Hero with name, pillars, and action links", () => {
    renderWithProviders(<Hero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Teja/i);
    expect(screen.getByRole("link", { name: /Graphify/i })).toHaveAttribute("href", "/graphify");
    expect(screen.getByRole("button", { name: /Get in touch/i })).toBeInTheDocument();
  });

  it("flickers robot portrait rapidly twice after a 6-second gap", () => {
    vi.useFakeTimers();
    renderWithProviders(<Hero />);

    const robots = screen.getAllByTestId("hero-robot-portrait");
    expect(robots[0]).toHaveAttribute("data-active", "false");

    // 6s gap -> Flash 1 ON (120ms)
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(robots[0]).toHaveAttribute("data-active", "true");

    // +120ms -> Flash 1 OFF
    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(robots[0]).toHaveAttribute("data-active", "false");

    // +65ms -> Flash 2 ON (120ms)
    act(() => {
      vi.advanceTimersByTime(65);
    });
    expect(robots[0]).toHaveAttribute("data-active", "true");

    // +120ms -> Flash 2 OFF
    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(robots[0]).toHaveAttribute("data-active", "false");
  });

  it("toggles the full-screen Menu overlay from Navbar and exposes semantic nav links", async () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByRole("link", { name: /^Resume$/i })).toHaveAttribute("href", "/resume");
    expect(screen.getByRole("link", { name: /^Graphify$/i })).toHaveAttribute("href", "/graphify");

    const menuBtn = screen.getByRole("button", { name: /Open navigation menu/i });
    fireEvent.click(menuBtn);
    expect(screen.getByRole("dialog", { name: /Site navigation/i })).toBeInTheDocument();
    const closeBtn = screen.getByRole("button", { name: /Close navigation menu/i });
    fireEvent.click(closeBtn);
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /Site navigation/i })).not.toBeInTheDocument();
    });
  });

  it("links to Resume and Graphify in Footer", () => {
    renderWithProviders(<Footer />);
    expect(screen.getByRole("link", { name: /Resume/i })).toHaveAttribute("href", "/resume");
    expect(screen.getByRole("link", { name: /Graphify/i })).toHaveAttribute("href", "/graphify");
  });

  it("opens case study modal when clicking a project row", () => {
    renderWithProviders(<Projects />);
    const firstRow = screen.getByRole("button", { name: /VitalMe/i });
    fireEvent.click(firstRow);
    expect(screen.getByText(/System Flow/i)).toBeInTheDocument();
    expect(screen.getByText(/Key Engineering Highlights/i)).toBeInTheDocument();
  });
});

describe("Admin CMS & visibility controls", () => {
  it("toggles section visibility and hides sections on Index", async () => {
    renderWithProviders(
      <>
        <Admin />
        <Index />
      </>
    );

    expect(screen.getByText(/Stack & tooling\./i)).toBeInTheDocument();

    const skillsToggle = screen.getByRole("switch", {
      name: /Toggle Capabilities \(Skills\) visibility/i,
    });
    fireEvent.click(skillsToggle);

    await waitFor(() => {
      expect(screen.queryByText(/Stack & tooling\./i)).not.toBeInTheDocument();
    });
  });

  it("adds a new project from Admin Projects Manager", async () => {
    renderWithProviders(
      <>
        <Admin />
        <Projects />
      </>
    );

    fireEvent.click(screen.getByRole("button", { name: /Projects \(/i }));
    fireEvent.click(screen.getByRole("button", { name: /Add Project/i }));

    fireEvent.change(screen.getByLabelText(/^Title \*/i), {
      target: { value: "VisionPulse" },
    });
    fireEvent.change(screen.getByLabelText(/^Subtitle \*/i), {
      target: { value: "Edge Telemetry Engine" },
    });
    fireEvent.change(screen.getByLabelText(/^Short Summary \*/i), {
      target: { value: "Real-time edge computer vision diagnostics dashboard." },
    });

    fireEvent.click(screen.getByRole("button", { name: /^Add Project$/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Open VisionPulse case study/i })).toBeInTheDocument();
    });
  });
});

describe("SEO metadata & structured data", () => {
  it("produces unique canonicals, titles, and JSON-LD for each indexable route", () => {
    const home = getSeoMetadata("/");
    const graphify = getSeoMetadata("/graphify");
    const resume = getSeoMetadata("/resume");
    const admin = getSeoMetadata("/admin");
    const missing = getSeoMetadata("/does-not-exist");

    expect(home.canonical).toBe(`${SITE_URL}/`);
    expect(graphify.canonical).toBe(`${SITE_URL}/graphify`);
    expect(resume.canonical).toBe(`${SITE_URL}/resume`);
    expect(admin.canonical).toBeUndefined();
    expect(admin.robots).toBe("noindex, nofollow");
    expect(missing.canonical).toBeUndefined();
    expect(missing.robots).toBe("noindex, nofollow");

    expect(home.title).not.toBe(graphify.title);
    expect(graphify.title).not.toBe(resume.title);

    const homeHtml = buildSeoHeadHtml(home);
    expect(homeHtml).toContain('name="twitter:card"');
    expect(homeHtml).not.toContain('property="twitter:card"');
    expect(SITE_URL).toBe("https://tejajetti.me");
    expect(homeHtml).toContain('rel="canonical" href="https://tejajetti.me/"');
    expect(homeHtml).toContain("SoftwareApplication");
    expect(homeHtml).toContain("VitalMe");
  });

  it("updates document head tags dynamically via SeoHead", () => {
    const { rerender } = render(
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        <MemoryRouter initialEntries={["/graphify"]}>
          <SeoHead pathname="/graphify" />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(document.title).toContain("Graphify");
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${SITE_URL}/graphify`
    );
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      expect.stringContaining("index, follow")
    );

    rerender(
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        <MemoryRouter initialEntries={["/unknown-route"]}>
          <SeoHead pathname="/unknown-route" />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(document.title).toContain("404");
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow"
    );
  });
});
