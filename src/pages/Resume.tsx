import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Printer, Download, Mail, Github, Linkedin, MapPin } from "lucide-react";
import {
  PROFILE,
  SKILL_GROUPS,
  EXPERIENCE,
  EDUCATION,
} from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";

const Resume: React.FC = () => {
  const { visibleProjects, visibility } = usePortfolio();

  const handlePrint = () => {
    window.print();
  };

  if (!visibility.resume) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <div className="max-w-md text-center space-y-4">
          <p className="editorial-kicker">Resume</p>
          <h1 className="text-4xl font-semibold tracking-[-0.03em]">Currently Hidden</h1>
          <p className="text-sm text-muted-foreground">
            This page has been toggled off in the portfolio settings.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-85 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-5 sm:px-8 md:px-12">
      <style>{`
        @media print {
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          .no-print {
            display: none !important;
          }
          .print-sheet {
            box-shadow: none !important;
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
          }
          @page {
            size: A4;
            margin: 1.4cm;
          }
        }
      `}</style>

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Action Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5 no-print">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="flex items-center gap-3">
            <a
              href="/resume.pdf"
              download="Teja_Jetti_Software_Dev_Intern_Resume.pdf"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-border bg-card text-xs font-medium hover:bg-secondary transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-medium hover:opacity-85 transition-opacity"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </header>

        {/* Printable Sheet */}
        <main className="editorial-surface rounded-2xl p-8 md:p-12 print-sheet space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-6">
            <div>
              <h1 className="text-4xl font-semibold tracking-[-0.03em]">
                {PROFILE.name}
              </h1>
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground mt-2">
                {PROFILE.role}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono text-muted-foreground">
              <a
                href={`mailto:${PROFILE.email}`}
                className="flex items-center gap-2 hover:text-foreground transition-colors"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>{PROFILE.email}</span>
              </a>
              <span className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{PROFILE.location}</span>
              </span>
              <a
                href={PROFILE.socials[0].href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-foreground transition-colors"
              >
                <Github className="w-3.5 h-3.5 shrink-0" />
                <span>github.com/sivatejajetti</span>
              </a>
              <a
                href={PROFILE.socials[1].href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-foreground transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 shrink-0" />
                <span>linkedin.com/in/teja-jetti-970158353</span>
              </a>
            </div>
          </div>

          {/* Summary */}
          <section className="space-y-2">
            <h2 className="editorial-kicker border-b border-border pb-2">Summary</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {PROFILE.bioParagraphs.join(" ")}
            </p>
          </section>

          {/* Skills */}
          <section className="space-y-3">
            <h2 className="editorial-kicker border-b border-border pb-2">
              Technical Capabilities
            </h2>
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              {SKILL_GROUPS.map((group) => (
                <div key={group.index} className="space-y-1">
                  <h3 className="font-semibold text-sm">{group.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {group.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Projects */}
          <section className="space-y-4">
            <h2 className="editorial-kicker border-b border-border pb-2">
              Selected Projects
            </h2>
            <div className="space-y-4">
              {visibleProjects.map((project) => (
                <div key={project.id} className="space-y-1">
                  <div className="flex flex-wrap justify-between items-baseline gap-2">
                    <h3 className="font-semibold text-sm">
                      {project.title} — {project.subtitle}
                    </h3>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {project.tech.slice(0, 4).join(", ")}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {project.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Experience */}
          <section className="space-y-3">
            <h2 className="editorial-kicker border-b border-border pb-2">
              Experience &amp; Milestones
            </h2>
            <div className="space-y-3">
              {EXPERIENCE.map((item) => (
                <div key={item.title} className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <div>
                    <h3 className="font-semibold text-sm">
                      {item.title} · {item.organization}
                    </h3>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <time className="font-mono text-[11px] text-muted-foreground shrink-0">
                    {item.period}
                  </time>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section className="space-y-3">
            <h2 className="editorial-kicker border-b border-border pb-2">Education</h2>
            <div className="space-y-3">
              {EDUCATION.map((edu) => (
                <div key={edu.degree} className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="font-semibold text-sm">{edu.degree}</h3>
                    <p className="text-xs text-muted-foreground">{edu.institution}</p>
                  </div>
                  <time className="font-mono text-[11px] text-muted-foreground shrink-0">
                    {edu.period}
                  </time>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Resume;
