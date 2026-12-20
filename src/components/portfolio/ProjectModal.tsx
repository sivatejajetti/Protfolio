import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ArrowUpRight, Github, Layers } from "lucide-react";
import { ProjectItem } from "@/data/portfolio";

interface ProjectModalProps {
  project: ProjectItem | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const ProjectModal = ({ project, isOpen, onOpenChange }: ProjectModalProps) => {
  if (!project) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl bg-card text-card-foreground border border-border p-0 overflow-hidden rounded-2xl gap-0">
        <div className="grid md:grid-cols-12 max-h-[88vh] overflow-y-auto">
          {/* Left Visual Column */}
          <div className="md:col-span-5 bg-secondary/50 border-b md:border-b-0 md:border-r border-border p-6 flex flex-col justify-between gap-5">
            <div className="overflow-hidden rounded-xl border border-border aspect-[4/3.6] bg-background">
              <img
                src={project.image}
                alt={`${project.title} — ${project.subtitle} screenshot`}
                width={1024}
                height={1024}
                decoding="async"
                className="object-cover w-full h-full"
              />
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-3 md:grid-cols-1 gap-3">
              {project.metrics.map((m) => (
                <div
                  key={m.label}
                  className="p-4 rounded-xl bg-background/80 border border-border/80 flex flex-col md:flex-row md:items-center justify-between gap-1"
                >
                  <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    {m.label}
                  </span>
                  <span className="text-base font-semibold">{m.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Editorial Case Study */}
          <div className="md:col-span-7 p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <DialogHeader className="text-left space-y-2.5">
                <div className="flex items-center gap-3 font-mono text-sm uppercase tracking-[0.16em] text-muted-foreground">
                  <span>{project.number}</span>
                  <span>·</span>
                  <span>{project.category}</span>
                  <span>·</span>
                  <span>{project.year}</span>
                </div>
                <DialogTitle className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em]">
                  {project.title}
                </DialogTitle>
                <p className="text-lg sm:text-xl font-medium text-foreground/85">{project.subtitle}</p>
                <DialogDescription className="text-base sm:text-lg text-muted-foreground leading-relaxed pt-1">
                  {project.longDescription}
                </DialogDescription>
              </DialogHeader>

              {/* Architecture Flow */}
              <div className="p-4 rounded-xl bg-secondary/60 border border-border space-y-1.5">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  <Layers className="w-4 h-4" />
                  <span>System Flow</span>
                </div>
                <p className="font-mono text-sm sm:text-base text-foreground leading-relaxed">
                  {project.architecture}
                </p>
              </div>

              {/* Engineering Highlights */}
              <div className="space-y-3">
                <h3 className="editorial-kicker">Key Engineering Highlights</h3>
                <ul className="space-y-2.5">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="text-base sm:text-lg text-muted-foreground leading-relaxed flex items-start gap-3"
                    >
                      <span className="w-2 h-2 rounded-full bg-foreground mt-2.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack */}
              <div className="space-y-3">
                <h3 className="editorial-kicker">Stack</h3>
                <div className="flex flex-wrap gap-2">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-sm px-4 py-1.5 rounded-full bg-secondary text-secondary-foreground border border-border/60"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Links */}
            <div className="flex flex-wrap gap-3 pt-5 border-t border-border">
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-base font-medium hover:opacity-85 transition-opacity"
                >
                  <span>Visit Live App</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border bg-secondary/50 text-foreground text-base font-medium hover:bg-secondary transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>Source Code</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectModal;
