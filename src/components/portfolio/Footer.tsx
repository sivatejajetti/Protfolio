import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";

const Footer = () => {
  const { visibility } = usePortfolio();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-border/80 py-12 sm:py-14" aria-label="Site Footer">
      <div className="editorial-container flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="text-lg font-medium tracking-[-0.015em]">{PROFILE.name}</p>
          <p className="font-mono text-sm text-muted-foreground" suppressHydrationWarning>
            © {new Date().getFullYear()} · {PROFILE.location}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 sm:gap-7 text-sm sm:text-base font-mono uppercase tracking-wider text-muted-foreground"
        >
          {visibility.projects && (
            <a href="/#projects" className="hover:text-foreground transition-colors">
              Work
            </a>
          )}
          {visibility.about && (
            <a href="/#about" className="hover:text-foreground transition-colors">
              About
            </a>
          )}
          {visibility.graphify && (
            <Link to="/graphify" className="hover:text-foreground transition-colors">
              Graphify
            </Link>
          )}
          {visibility.resume && (
            <Link to="/resume" className="hover:text-foreground transition-colors">
              Resume
            </Link>
          )}
          {visibility.contact && (
            <a href="/#contact" className="hover:text-foreground transition-colors">
              Contact
            </a>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {PROFILE.socials.slice(0, 2).map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-base font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>{s.label}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          ))}
          <button
            type="button"
            onClick={scrollToTop}
            className="px-4 py-2 rounded-full border border-border text-sm font-mono uppercase tracking-wider hover:bg-secondary transition-colors"
          >
            Top ↑
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
