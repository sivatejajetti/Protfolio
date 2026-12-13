import { motion } from "framer-motion";
import { PRINCIPLES, PROFILE } from "@/data/portfolio";

const About = () => {
  return (
    <section id="about" className="py-24 sm:py-36 border-t border-border/80">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left Sticky Label */}
          <div className="lg:col-span-4 space-y-4">
            <p className="editorial-kicker">02 / About</p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.05]">
              Bridging machine intelligence &amp; web craft.
            </h2>
            <p className="font-mono text-sm sm:text-base text-muted-foreground pt-2">
              {PROFILE.role}
            </p>
          </div>

          {/* Right Narrative + Principles Grid */}
          <div className="lg:col-span-8 space-y-14">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
              className="space-y-6 text-xl sm:text-2xl md:text-[26px] text-muted-foreground leading-[1.55]"
            >
              {PROFILE.bioParagraphs.map((para, idx) => (
                <p key={idx} className={idx === 0 ? "text-foreground/95 font-normal" : ""}>
                  {para}
                </p>
              ))}
            </motion.div>

            {/* 2x2 Hairline Principles Grid */}
            <div className="grid sm:grid-cols-2 border-t border-l border-border">
              {PRINCIPLES.map((item, idx) => (
                <motion.div
                  key={item.code}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="p-8 sm:p-10 border-r border-b border-border bg-card/40 hover:bg-secondary/40 transition-colors space-y-3"
                >
                  <span className="font-mono text-sm text-muted-foreground">
                    {item.code}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em]">
                    {item.title}
                  </h3>
                  <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
