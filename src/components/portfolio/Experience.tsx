import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { EXPERIENCE } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";

const Experience = () => {
  const { visibility } = usePortfolio();
  return (
    <section id="experience" className="py-24 sm:py-36 border-t border-border/80">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4 space-y-5">
            <div className="space-y-4">
              <p className="editorial-kicker">04 / Experience</p>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.05]">
                Milestones &amp; credentials.
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-sm">
                Hands-on security internships, timed hackathons, and self-directed production launches.
              </p>
            </div>
            {visibility.resume && (
              <Link
                to="/resume"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-card hover:bg-primary hover:text-primary-foreground text-xs sm:text-sm font-mono uppercase tracking-wider transition-colors"
              >
                <span>View Printable Resume</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          <div className="lg:col-span-8 border-t border-border">
            {EXPERIENCE.map((item, index) => (
              <motion.article
                key={item.title}
                initial={{ y: 14 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 py-9 sm:py-10 border-b border-border items-start"
              >
                <div className="sm:col-span-3 flex sm:flex-col items-center sm:items-start justify-between gap-2.5">
                  <time className="font-mono text-sm sm:text-base text-muted-foreground tabular-nums">
                    {item.period}
                  </time>
                  <span className="font-mono text-xs sm:text-sm uppercase tracking-wider px-3.5 py-1 rounded-full border border-border text-muted-foreground">
                    {item.type}
                  </span>
                </div>

                <div className="sm:col-span-9 space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em]">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base font-mono uppercase tracking-wider text-muted-foreground">
                    {item.organization}
                  </p>
                  <p className="text-base sm:text-lg text-muted-foreground leading-relaxed pt-1.5">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
