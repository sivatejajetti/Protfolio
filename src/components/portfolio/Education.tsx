import { motion } from "framer-motion";
import { EDUCATION } from "@/data/portfolio";

const Education = () => {
  return (
    <section id="education" className="py-24 sm:py-36 border-t border-border/80">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4 space-y-4">
            <p className="editorial-kicker">05 / Education</p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.05]">
              Academic foundation.
            </h2>
          </div>

          <div className="lg:col-span-8 border-t border-border">
            {EDUCATION.map((item, index) => (
              <motion.div
                key={item.degree}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 py-9 sm:py-10 border-b border-border items-start"
              >
                <div className="sm:col-span-3 flex sm:flex-col items-center sm:items-start justify-between gap-2.5">
                  <span className="font-mono text-sm sm:text-base text-muted-foreground tabular-nums">
                    {item.period}
                  </span>
                  {item.current && (
                    <span className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm uppercase tracking-wider px-3.5 py-1 rounded-full bg-primary text-primary-foreground">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Pursuing
                    </span>
                  )}
                </div>

                <div className="sm:col-span-9 space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em]">
                    {item.degree}
                  </h3>
                  <p className="text-sm sm:text-base font-mono uppercase tracking-wider text-muted-foreground">
                    {item.institution}
                  </p>
                  <p className="text-base sm:text-lg text-muted-foreground leading-relaxed pt-1.5">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Education;
