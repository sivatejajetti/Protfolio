import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { PROFILE } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";

const PORTRAIT_MASK = [
  "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.4) 10%, #000 24%, #000 76%, rgba(0,0,0,0.4) 90%, transparent 100%)",
  "linear-gradient(to bottom, transparent 0%, #000 4%, #000 56%, rgba(0,0,0,0.75) 70%, rgba(0,0,0,0.28) 84%, transparent 96%)",
].join(", ");

const FLICKER_GAP_BETWEEN_BURSTS_MS = 6000;
const FLICKER_DURATION_MS = 120;
const FLICKER_PAUSE_MS = 65;

const Hero = () => {
  const { resolvedTheme } = useTheme();
  const { visibility } = usePortfolio();
  const [mounted, setMounted] = useState(false);
  const [isRobotFlicker, setIsRobotFlicker] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timeouts: number[] = [];
    let cancelled = false;

    const runCycle = () => {
      const burstId = window.setTimeout(() => {
        if (cancelled) return;

        // Flash 1 (fast 120ms)
        setIsRobotFlicker(true);
        timeouts.push(
          window.setTimeout(() => {
            setIsRobotFlicker(false);
          }, FLICKER_DURATION_MS)
        );

        // Flash 2 (fast 120ms after 65ms gap)
        const secondStart = FLICKER_DURATION_MS + FLICKER_PAUSE_MS;
        const burstEnd = secondStart + FLICKER_DURATION_MS;
        timeouts.push(
          window.setTimeout(() => {
            setIsRobotFlicker(true);
          }, secondStart)
        );
        timeouts.push(
          window.setTimeout(() => {
            setIsRobotFlicker(false);
            if (!cancelled) runCycle();
          }, burstEnd)
        );
      }, FLICKER_GAP_BETWEEN_BURSTS_MS);

      timeouts.push(burstId);
    };

    runCycle();

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const renderPortrait = (sizeClass: string) => {
    if (isDark) {
      return (
        <div className={`relative ${sizeClass} flex items-center justify-center`}>
          <img
            src="/teja-hero-torn.png?v=2"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.dataset.fallback) {
                target.dataset.fallback = "true";
                target.src = "/teja-hero.png";
              }
            }}
            alt="Portrait of Teja Jetti with torn paper border"
            width={1024}
            height={1024}
            loading="eager"
            decoding="async"
            fetchpriority="high"
            className={`relative w-full h-full object-contain select-none pointer-events-none ${
              isRobotFlicker ? "opacity-0" : "opacity-100"
            }`}
            style={{
              filter: "drop-shadow(0 18px 40px rgba(0, 0, 0, 0.72))",
            }}
          />
          <img
            src="/teja-robot-torn.png?v=4"
            alt=""
            aria-hidden="true"
            data-testid="hero-robot-portrait"
            data-active={isRobotFlicker ? "true" : "false"}
            width={1024}
            height={1024}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 w-full h-full object-contain select-none pointer-events-none ${
              isRobotFlicker ? "opacity-100 scale-[1.005]" : "opacity-0"
            }`}
            style={{
              filter: "drop-shadow(0 18px 40px rgba(0, 0, 0, 0.72))",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1/4 bg-gradient-to-t from-background via-background/40 to-transparent"
          />
        </div>
      );
    }

    return (
      <div className={`relative ${sizeClass} flex items-center justify-center`}>
        {/* Matching canvas backdrop inside same stacking context for seamless multiply */}
        <div aria-hidden="true" className="absolute inset-0 bg-background" />
        <img
          src="/teja-hero.jpg"
          alt="Portrait of Teja Jetti"
          width={1024}
          height={1024}
          loading="eager"
          decoding="async"
          fetchpriority="high"
          className={`relative w-full h-full object-cover object-[50%_10%] select-none pointer-events-none mix-blend-multiply contrast-[1.04] saturate-[0.95] ${
            isRobotFlicker ? "opacity-0" : "opacity-100"
          }`}
          style={{
            WebkitMaskImage: PORTRAIT_MASK,
            WebkitMaskComposite: "source-in",
            maskImage: PORTRAIT_MASK,
            maskComposite: "intersect",
          }}
        />
        <img
          src="/teja-robot.jpg?v=4"
          alt=""
          aria-hidden="true"
          data-testid="hero-robot-portrait"
          data-active={isRobotFlicker ? "true" : "false"}
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-[50%_10%] select-none pointer-events-none mix-blend-multiply contrast-[1.06] ${
            isRobotFlicker ? "opacity-100 scale-[1.005]" : "opacity-0"
          }`}
          style={{
            WebkitMaskImage: PORTRAIT_MASK,
            WebkitMaskComposite: "source-in",
            maskImage: PORTRAIT_MASK,
            maskComposite: "intersect",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1/3 bg-gradient-to-t from-background via-background/70 to-transparent"
        />
      </div>
    );
  };

  return (
    <section
      aria-label="Hero"
      className="relative min-h-[100svh] bg-background flex flex-col justify-between pt-24 pb-8 sm:pb-10 overflow-hidden"
    >
      {/* Full-Scale Centered Portrait Stage (Desktop) */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.85, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:flex pointer-events-none absolute inset-0 items-center justify-center z-10 overflow-hidden"
      >
        {renderPortrait("w-[min(72vw,105vh,1080px)] aspect-square")}
      </motion.div>

      {/* Main Asymmetrical Foreground Layer */}
      <div className="editorial-container flex-1 flex items-center w-full relative z-20">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-4">
          {/* Left: Oversized Display Name */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 pt-2 lg:pt-0"
          >
            <h1 className="text-[clamp(5.25rem,12.5vw,14rem)] font-semibold tracking-[-0.05em] leading-[0.86] text-foreground select-none">
              {PROFILE.firstName}
              <br />
              {PROFILE.lastName}
              <span className="sr-only">{` — ${PROFILE.role}`}</span>
            </h1>
          </motion.div>

          {/* Mobile / Tablet Portrait */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden flex justify-center items-center relative my-[-1rem]"
          >
            {renderPortrait("w-full max-w-[570px] aspect-square")}
          </motion.div>

          {/* Spacer on Desktop where portrait centers */}
          <div className="hidden lg:block lg:col-span-3" />

          {/* Right: Editorial Bio Statement */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 flex lg:justify-end"
          >
            <div className="max-w-[480px] space-y-6">
              <p className="text-2xl sm:text-[28px] lg:text-[34px] leading-[1.32] tracking-[-0.02em] text-foreground/90 font-normal">
                {PROFILE.tagline}
              </p>

              {visibility.projects && (
                <a
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("projects");
                  }}
                  className="group inline-flex items-center gap-2.5 text-sm sm:text-base font-mono uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span>Explore Selected Work</span>
                  <span className="inline-block group-hover:translate-y-0.5 transition-transform">
                    ↓
                  </span>
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Editorial Strip (Disciplines + CTA Pills) */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="editorial-container w-full pt-4 relative z-20"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          {/* Three Micro Pillars */}
          <div className="grid grid-cols-3 gap-4 sm:gap-10 lg:gap-16 flex-1 max-w-4xl">
            {PROFILE.pillars.map((pillar) => (
              <span
                key={pillar}
                className="font-mono text-xs sm:text-sm md:text-base uppercase tracking-[0.12em] text-foreground/85"
              >
                {pillar}
              </span>
            ))}
          </div>

          {/* Right Pill Actions (Graphify + Get in touch) */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            {visibility.graphify && (
              <Link
                to="/graphify"
                className="px-6 py-3 rounded-full bg-secondary text-secondary-foreground text-base sm:text-lg font-medium tracking-[-0.01em] hover:bg-muted transition-colors inline-flex items-center gap-2.5"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Graphify</span>
              </Link>
            )}
            {visibility.contact && (
              <button
                type="button"
                onClick={() => scrollTo("contact")}
                className="px-6 py-3 rounded-full bg-primary text-primary-foreground text-base sm:text-lg font-medium tracking-[-0.01em] hover:opacity-85 transition-opacity"
              >
                Get in touch
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
