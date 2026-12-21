import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { ProjectItem } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";
import ProjectModal from "./ProjectModal";

const Projects = () => {
  const { visibleProjects } = usePortfolio();
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (project: ProjectItem) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const activePreview =
    visibleProjects.find((project) => project.id === hoveredProject?.id) ?? visibleProjects[0];

  return (
    <section id="projects" className="py-24 sm:py-36 border-t border-border/80 relative">
      <div className="editorial-container">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-16 sm:mb-24">
          <div className="lg:col-span-7 space-y-4">
            <p className="editorial-kicker">01 / Selected Work</p>
            <h2 className="text-5xl sm:text-7xl md:text-8xl font-semibold tracking-[-0.04em] leading-[0.98]">
              Built for utility,
              <br />
              <span className="text-muted-foreground">engineered end-to-end.</span>
            </h2>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <p className="text-lg sm:text-xl text-muted-foreground max-w-lg lg:ml-auto leading-relaxed">
              {visibleProjects.length === 0
                ? "Projects will appear here once published from the portfolio manager."
                : `${visibleProjects.length} shipped application${visibleProjects.length === 1 ? "" : "s"} spanning AI systems, full-stack engineering, and interactive web tooling. Click any row for architecture details.`}
            </p>
          </div>
        </div>

        {/* Editorial Numbered Index + Sticky Preview */}
        {visibleProjects.length > 0 && activePreview && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Project Rows */}
          <div
            className="lg:col-span-7 border-t border-border"
            onMouseLeave={() => setHoveredProject(null)}
          >
            {visibleProjects.map((project, index) => {
              const isHovered = hoveredProject?.id === project.id;

              return (
                <motion.article
                  key={project.id}
                  initial={{ y: 18 }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.45, delay: index * 0.06 }}
                  onMouseEnter={() => setHoveredProject(project)}
                  onClick={() => openModal(project)}
                  className="group border-b border-border py-9 sm:py-11 cursor-pointer transition-colors hover:bg-secondary/40 -mx-3 sm:-mx-4 px-3 sm:px-4 rounded-xl"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    {/* Left: Number + Title + Subtitle */}
                    <div className="flex items-start gap-5 sm:gap-7">
                      <span className="font-mono text-base sm:text-lg text-muted-foreground pt-2 tabular-nums">
                        {project.number}
                      </span>
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] group-hover:translate-x-1 transition-transform duration-300">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openModal(project);
                              }}
                              aria-label={`Open ${project.title} case study`}
                              className="text-left focus:outline-none focus-visible:underline"
                            >
                              {project.title}
                            </button>
                          </h3>
                          <span className="font-mono text-xs sm:text-sm uppercase tracking-wider px-3.5 py-1 rounded-full border border-border text-muted-foreground">
                            {project.category}
                          </span>
                        </div>
                        <p className="text-lg sm:text-xl text-muted-foreground max-w-xl leading-relaxed">
                          {project.description}
                        </p>
                      </div>
                    </div>

                    {/* Right: Year + Quick Actions */}
                    <div className="flex items-center gap-3 sm:gap-4 pl-10 sm:pl-0 shrink-0 pt-1">
                      <span className="font-mono text-sm sm:text-base text-muted-foreground tabular-nums">
                        {project.year}
                      </span>

                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`${project.title} GitHub repository`}
                          className="w-11 h-11 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors"
                        >
                          <Github className="w-5 h-5" />
                        </a>
                      )}

                      {project.live && (
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`${project.title} live deployment`}
                          className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                            isHovered
                              ? "bg-primary text-primary-foreground"
                              : "border border-border text-foreground hover:bg-primary hover:text-primary-foreground"
                          }`}
                        >
                          <ArrowUpRight className="w-5 h-5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Mobile/Tablet Inline Preview + Stack Pills */}
                  <div className="mt-6 pl-10 sm:pl-14 space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="font-mono text-xs sm:text-sm px-3.5 py-1.5 rounded-md bg-secondary/80 text-secondary-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="lg:hidden overflow-hidden rounded-xl border border-border aspect-[16/10] bg-secondary">
                      <img
                        src={project.image}
                        alt={`${project.title} — ${project.subtitle} preview`}
                        width={1024}
                        height={1024}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Desktop Sticky Visual Preview Inspector (~2x larger frame & text) */}
          <div className="hidden lg:block lg:col-span-5 sticky top-28">
            <div className="editorial-surface rounded-2xl p-6 space-y-5 overflow-hidden">
              <div className="flex items-center justify-between text-sm font-mono uppercase tracking-[0.14em] text-muted-foreground px-1">
                <span>
                  {hoveredProject ? `${hoveredProject.number} · ${hoveredProject.title}` : "Preview Frame"}
                </span>
                <span>{hoveredProject ? hoveredProject.year : "Hover a row"}</span>
              </div>

              <div className="relative aspect-[4/3.6] rounded-xl overflow-hidden bg-secondary border border-border/70">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={activePreview.id}
                    src={activePreview.image}
                    alt={`${activePreview.title} — ${activePreview.subtitle} interface`}
                    width={1024}
                    height={1024}
                    decoding="async"
                    initial={{ opacity: 0.4, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
              </div>

              <div className="px-1 space-y-3">
                <p className="text-xl font-semibold tracking-[-0.015em]">
                  {activePreview.subtitle}
                </p>
                <p className="text-base text-muted-foreground leading-relaxed line-clamp-3">
                  {activePreview.longDescription}
                </p>
                <button
                  type="button"
                  onClick={() => openModal(activePreview)}
                  className="pt-1 inline-flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-foreground hover:opacity-70 transition-opacity"
                >
                  <span>Open Case Study</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>

      <ProjectModal
        project={selectedProject}
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </section>
  );
};

export default Projects;
