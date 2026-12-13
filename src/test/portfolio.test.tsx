import { describe, it, expect, beforeAll, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { PROJECTS, PROFILE, SKILL_GROUPS } from "@/data/portfolio";
import Hero from "@/components/portfolio/Hero";
import Navbar from "@/components/portfolio/Navbar";
import Projects from "@/components/portfolio/Projects";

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
});

afterEach(() => {
  vi.useRealTimers();
});

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <MemoryRouter>{ui}</MemoryRouter>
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

  it("toggles the full-screen Menu overlay from Navbar", async () => {
    renderWithProviders(<Navbar />);
    const menuBtn = screen.getByRole("button", { name: /Open navigation menu/i });
    fireEvent.click(menuBtn);
    expect(screen.getByRole("dialog", { name: /Site navigation/i })).toBeInTheDocument();
    const closeBtn = screen.getByRole("button", { name: /Close navigation menu/i });
    fireEvent.click(closeBtn);
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /Site navigation/i })).not.toBeInTheDocument();
    });
  });

  it("opens case study modal when clicking a project row", () => {
    renderWithProviders(<Projects />);
    const firstRow = screen.getByRole("button", { name: /VitalMe/i });
    fireEvent.click(firstRow);
    expect(screen.getByText(/System Flow/i)).toBeInTheDocument();
    expect(screen.getByText(/Key Engineering Highlights/i)).toBeInTheDocument();
  });
});
