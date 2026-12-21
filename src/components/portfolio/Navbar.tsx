import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, Check, Copy, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { PROFILE, type SectionKey } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";

const MENU_LINKS: {
  index: string;
  label: string;
  target: string;
  isRoute: boolean;
  visibilityKey: SectionKey;
}[] = [
  { index: "01", label: "Work", target: "#projects", isRoute: false, visibilityKey: "projects" },
  { index: "02", label: "About", target: "#about", isRoute: false, visibilityKey: "about" },
  { index: "03", label: "Capabilities", target: "#skills", isRoute: false, visibilityKey: "skills" },
  { index: "04", label: "Experience", target: "#experience", isRoute: false, visibilityKey: "experience" },
  { index: "05", label: "Graphify", target: "/graphify", isRoute: true, visibilityKey: "graphify" },
  { index: "06", label: "Resume", target: "/resume", isRoute: true, visibilityKey: "resume" },
  { index: "07", label: "Contact", target: "#contact", isRoute: false, visibilityKey: "contact" },
];

const HEADER_NAV_LINKS: {
  label: string;
  target: string;
  isRoute: boolean;
  visibilityKey: SectionKey;
}[] = [
  { label: "Work", target: "#projects", isRoute: false, visibilityKey: "projects" },
  { label: "About", target: "#about", isRoute: false, visibilityKey: "about" },
  { label: "Graphify", target: "/graphify", isRoute: true, visibilityKey: "graphify" },
  { label: "Resume", target: "/resume", isRoute: true, visibilityKey: "resume" },
  { label: "Contact", target: "#contact", isRoute: false, visibilityKey: "contact" },
];

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [localTime, setLocalTime] = useState("");
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { theme, setTheme } = useTheme();
  const { visibility } = usePortfolio();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  const visibleHeaderLinks = HEADER_NAV_LINKS.filter((item) => visibility[item.visibilityKey]);
  const visibleMenuLinks = MENU_LINKS.filter((item) => visibility[item.visibilityKey]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: PROFILE.timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      setLocalTime(formatter.format(new Date()));
    };

    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsMenuOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: { target: string; isRoute: boolean }
  ) => {
    setIsMenuOpen(false);
    if (item.isRoute) {
      return;
    }

    if (isHome) {
      e.preventDefault();
      const el = document.querySelector(item.target);
      el?.scrollIntoView({ behavior: "smooth" });
    } else {
      e.preventDefault();
      navigate(`/${item.target}`);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "bg-background/85 backdrop-blur-md border-b border-border/60 py-4"
            : "bg-transparent py-6 sm:py-7"
        }`}
      >
        <div className="editorial-container flex items-center justify-between gap-4">
          {/* Left Identity */}
          <Link
            to="/"
            className="text-lg sm:text-xl md:text-2xl font-semibold tracking-[-0.025em] text-foreground hover:opacity-70 transition-opacity shrink-0"
          >
            {PROFILE.name}
          </Link>

          {/* Subtle Desktop Navigation for Crawlability & Quick Jump */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-xs font-mono uppercase tracking-[0.14em] text-muted-foreground"
          >
            {visibleHeaderLinks.map((item) =>
              item.isRoute ? (
                <Link
                  key={item.label}
                  to={item.target}
                  className="hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={`/${item.target}`}
                  onClick={(e) => handleLinkClick(e, item)}
                  className="hover:text-foreground transition-colors"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          {/* Right Utilities + Menu Pill */}
          <div className="flex items-center gap-3.5 sm:gap-7">
            <div className="hidden sm:flex items-center gap-3 text-sm sm:text-base text-muted-foreground tracking-[-0.01em]">
              <span>{PROFILE.location}</span>
              <span className="font-mono text-sm sm:text-[15px] text-foreground/80 tabular-nums">
                {localTime || "--:--"}
              </span>
            </div>

            {mounted && (
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                className="w-11 h-11 rounded-full border border-border bg-secondary/75 hover:bg-secondary flex items-center justify-center text-foreground transition-colors"
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-expanded={isMenuOpen}
              aria-label="Open navigation menu"
              className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-primary text-primary-foreground text-base font-medium tracking-[-0.01em] hover:opacity-85 transition-opacity"
            >
              <span>Menu</span>
              <span className="flex flex-col gap-[4px]" aria-hidden="true">
                <span className="w-4 h-[2px] bg-current block rounded-full" />
                <span className="w-4 h-[2px] bg-current block rounded-full" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Editorial Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl flex flex-col justify-between py-6 sm:py-8"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            {/* Top Bar inside Overlay */}
            <div className="editorial-container w-full flex items-center justify-between">
              <span className="text-lg sm:text-2xl font-semibold tracking-[-0.025em]">
                {PROFILE.name}
              </span>

              <div className="flex items-center gap-3">
                {mounted && (
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="px-4 py-2.5 rounded-full border border-border text-sm font-mono uppercase tracking-wider hover:bg-secondary transition-colors inline-flex items-center gap-2"
                  >
                    {theme === "dark" ? (
                      <>
                        <Sun className="w-4 h-4" /> Light
                      </>
                    ) : (
                      <>
                        <Moon className="w-4 h-4" /> Dark
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-primary text-primary-foreground text-base font-medium hover:opacity-85 transition-opacity"
                >
                  <span>Close</span>
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Index Links */}
            <div className="editorial-container w-full my-auto py-8">
              <div className="grid lg:grid-cols-12 gap-12 items-end">
                <nav aria-label="Full navigation index" className="lg:col-span-8 flex flex-col divide-y divide-border/70 border-y border-border/70">
                  {visibleMenuLinks.map((item, idx) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.04 }}
                    >
                      {item.isRoute ? (
                        <Link
                          to={item.target}
                          onClick={() => setIsMenuOpen(false)}
                          className="group flex items-baseline justify-between py-4 sm:py-5 text-left transition-colors"
                        >
                          <div className="flex items-baseline gap-6 sm:gap-10">
                            <span className="font-mono text-base text-muted-foreground">
                              {item.index}
                            </span>
                            <span className="text-5xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.04em] group-hover:translate-x-2 transition-transform duration-300">
                              {item.label}
                            </span>
                          </div>
                          <ArrowUpRight className="w-7 h-7 sm:w-8 sm:h-8 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                        </Link>
                      ) : (
                        <a
                          href={`/${item.target}`}
                          onClick={(e) => handleLinkClick(e, item)}
                          className="group flex items-baseline justify-between py-4 sm:py-5 text-left transition-colors"
                        >
                          <div className="flex items-baseline gap-6 sm:gap-10">
                            <span className="font-mono text-base text-muted-foreground">
                              {item.index}
                            </span>
                            <span className="text-5xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.04em] group-hover:translate-x-2 transition-transform duration-300">
                              {item.label}
                            </span>
                          </div>
                          <ArrowUpRight className="w-7 h-7 sm:w-8 sm:h-8 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                        </a>
                      )}
                    </motion.div>
                  ))}
                </nav>

                {/* Right Editorial Sidebar inside Menu */}
                <div className="lg:col-span-4 space-y-8">
                  <div className="space-y-3">
                    <p className="editorial-kicker">Direct Contact</p>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-3 text-xl sm:text-2xl font-medium hover:opacity-75 transition-opacity"
                    >
                      <span>{PROFILE.email}</span>
                      {copied ? (
                        <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-5 h-5 text-muted-foreground" />
                      )}
                    </button>
                    <p className="text-base text-muted-foreground">
                      {copied ? "Email copied to clipboard." : "Click to copy email address."}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <p className="editorial-kicker">Socials</p>
                    <div className="flex flex-wrap gap-2.5">
                      {PROFILE.socials.map((s) => (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-5 py-2.5 rounded-full border border-border text-sm sm:text-base font-medium hover:bg-primary hover:text-primary-foreground transition-colors inline-flex items-center gap-1.5"
                        >
                          {s.label}
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                      ))}
                    </div>
                  </div>

                  <p className="font-mono text-sm text-muted-foreground">
                    Tip: Press Ctrl/Cmd + K anytime to toggle this index.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Strip inside Overlay */}
            <div className="editorial-container w-full flex flex-wrap items-center justify-between gap-4 text-sm sm:text-base text-muted-foreground font-mono">
              <span>{PROFILE.location} · {localTime} IST</span>
              <span suppressHydrationWarning>© {new Date().getFullYear()} {PROFILE.name}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
