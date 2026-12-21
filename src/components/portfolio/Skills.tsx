import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { SKILL_GROUPS } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";

const Skills = () => {
  const { visibility } = usePortfolio();
  return (
    <section id="skills" className="py-24 sm:py-36 border-t border-border/80">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16 sm:mb-20">
          <div className="lg:col-span-7 space-y-4">
            <p className="editorial-kicker">03 / Capabilities</p>
            <h2 className="text-5xl sm:text-7xl font-semibold tracking-[-0.04em] leading-[1.02]">
              Stack &amp; tooling.
            </h2>
          </div>
          {visibility.graphify && (
            <div className="lg:col-span-5 lg:text-right">
              <Link
                to="/graphify"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full border border-border bg-card hover:bg-primary hover:text-primary-foreground text-sm sm:text-base font-mono uppercase tracking-wider transition-colors"
              >
                <span>Inspect Interactive Skill Graph</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>

        {/* Hairline List of Skill Domains */}
        <div className="border-t border-border">
          {SKILL_GROUPS.map((group, idx) => (
            <motion.div
              key={group.index}
              initial={{ y: 14 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 py-10 sm:py-12 border-b border-border items-start"
            >
              <div className="lg:col-span-5 flex items-baseline gap-6">
                <span className="font-mono text-base text-muted-foreground tabular-nums">
                  {group.index}
                </span>
                <div>
                  <h3 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em]">
                    {group.title}
                  </h3>
                  <p className="text-base sm:text-lg text-muted-foreground mt-2 max-w-sm leading-relaxed">
                    {group.summary}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-wrap gap-3 pl-10 lg:pl-0">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="px-5 py-2.5 rounded-full border border-border bg-card text-sm sm:text-base font-medium hover:border-foreground/50 transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
