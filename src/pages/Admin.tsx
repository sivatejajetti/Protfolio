import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "next-themes";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Database,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DEFAULT_VISIBILITY,
  type ProjectItem,
  type SectionKey,
  type SectionVisibility,
} from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { uploadProjectImageFile, verifyAdminAccess } from "@/lib/portfolioCms";

const SECTION_META: {
  key: SectionKey;
  label: string;
  description: string;
  kind: "Section" | "Route";
}[] = [
  {
    key: "hero",
    label: "Hero",
    description: "Main opening display title, portrait, and primary CTA strip.",
    kind: "Section",
  },
  {
    key: "projects",
    label: "Selected Work (Projects)",
    description: "Interactive numbered project list, preview inspector, and case study modals.",
    kind: "Section",
  },
  {
    key: "about",
    label: "About & Principles",
    description: "Bio narrative and 2x2 engineering principles grid.",
    kind: "Section",
  },
  {
    key: "skills",
    label: "Capabilities (Skills)",
    description: "Categorized technical stack and tooling tags.",
    kind: "Section",
  },
  {
    key: "experience",
    label: "Experience & Credentials",
    description: "Internships, certifications, hackathons, and launches timeline.",
    kind: "Section",
  },
  {
    key: "education",
    label: "Education",
    description: "Academic foundation and degree timeline.",
    kind: "Section",
  },
  {
    key: "contact",
    label: "Contact",
    description: "Direct email copy, social links, and contact message form.",
    kind: "Section",
  },
  {
    key: "graphify",
    label: "Graphify (/graphify)",
    description: "Interactive dependency graph & GitHub telemetry page and nav links.",
    kind: "Route",
  },
  {
    key: "resume",
    label: "Resume (/resume)",
    description: "Printable A4 resume page, PDF download link, and nav links.",
    kind: "Route",
  },
];

interface ProjectFormState {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  description: string;
  longDescription: string;
  highlightsText: string;
  architecture: string;
  techText: string;
  github: string;
  live: string;
  image: string;
  metrics: { label: string; value: string }[];
  visible: boolean;
}

function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createEmptyFormState(): ProjectFormState {
  return {
    id: "",
    title: "",
    subtitle: "",
    year: String(new Date().getFullYear()),
    category: "AI + Full Stack",
    description: "",
    longDescription: "",
    highlightsText: "",
    architecture: "",
    techText: "React, TypeScript, Tailwind CSS",
    github: "",
    live: "",
    image: "/placeholder.svg",
    metrics: [{ label: "Status", value: "Deployed" }],
    visible: true,
  };
}

function projectToFormState(project: ProjectItem): ProjectFormState {
  return {
    id: project.id,
    title: project.title,
    subtitle: project.subtitle,
    year: project.year,
    category: project.category,
    description: project.description,
    longDescription: project.longDescription,
    highlightsText: project.highlights.join("\n"),
    architecture: project.architecture,
    techText: project.tech.join(", "),
    github: project.github ?? "",
    live: project.live ?? "",
    image: project.image,
    metrics:
      project.metrics.length > 0
        ? project.metrics.map((metric) => ({ ...metric }))
        : [{ label: "Status", value: "Deployed" }],
    visible: project.visible !== false,
  };
}

const Admin: React.FC = () => {
  const {
    visibility,
    projects,
    source,
    updateVisibility,
    upsertProject,
    removeProject,
    reorderProjects,
    resetPreviewData,
  } = usePortfolio();

  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Auth state
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(!isSupabaseConfigured);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Editor state
  const [activeTab, setActiveTab] = useState<"visibility" | "projects">("visibility");
  const [savingVisibility, setSavingVisibility] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectFormState>(createEmptyFormState);
  const [savingProject, setSavingProject] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      setIsAuthorizedAdmin(true);
      return;
    }

    let active = true;

    const evaluateSession = async (nextSession: Session | null) => {
      if (!active) return;
      setSession(nextSession);
      if (!nextSession?.user?.email) {
        setIsAuthorizedAdmin(false);
        setAuthLoading(false);
        return;
      }
      const allowed = await verifyAdminAccess(nextSession.user.email);
      if (active) {
        setIsAuthorizedAdmin(allowed);
        setAuthLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      void evaluateSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void evaluateSession(nextSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const visibleSectionsCount = useMemo(
    () => Object.values(visibility).filter(Boolean).length,
    [visibility]
  );

  const visibleProjectsCount = useMemo(
    () => projects.filter((project) => project.visible !== false).length,
    [projects]
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setLoginSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      toast.success("Signed in to portfolio admin.");
      setLoginPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Failed to sign in.");
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    toast.success("Signed out.");
  };

  const handleToggleSection = async (key: SectionKey, checked: boolean) => {
    const next: SectionVisibility = { ...visibility, [key]: checked };
    setSavingVisibility(true);
    try {
      await updateVisibility(next);
      toast.success(`${checked ? "Shown" : "Hidden"} ${key} on portfolio.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update visibility.");
    } finally {
      setSavingVisibility(false);
    }
  };

  const handleResetVisibility = async () => {
    setSavingVisibility(true);
    try {
      await updateVisibility({ ...DEFAULT_VISIBILITY });
      toast.success("All sections and routes set to visible.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to reset visibility.");
    } finally {
      setSavingVisibility(false);
    }
  };

  const openNewProjectModal = () => {
    setEditingProjectId(null);
    setProjectForm(createEmptyFormState());
    setIsProjectModalOpen(true);
  };

  const openEditProjectModal = (project: ProjectItem) => {
    setEditingProjectId(project.id);
    setProjectForm(projectToFormState(project));
    setIsProjectModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const publicUrl = await uploadProjectImageFile(file);
      setProjectForm((prev) => ({ ...prev, image: publicUrl }));
      toast.success(
        isSupabaseConfigured
          ? "Image uploaded to Supabase Storage."
          : "Image loaded in local preview mode."
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = projectForm.title.trim();
    const subtitle = projectForm.subtitle.trim();
    const description = projectForm.description.trim();

    if (!title || !subtitle || !description) {
      toast.error("Title, subtitle, and short description are required.");
      return;
    }

    const baseSlug = editingProjectId ?? (slugifyId(projectForm.id || title) || `project-${Date.now()}`);
    if (!editingProjectId && projects.some((item) => item.id === baseSlug)) {
      toast.error(`A project with id "${baseSlug}" already exists. Choose another ID or title.`);
      return;
    }

    const existing = projects.find((item) => item.id === editingProjectId);
    const highlights = projectForm.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const tech = projectForm.techText
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    const metrics = projectForm.metrics
      .map((metric) => ({ label: metric.label.trim(), value: metric.value.trim() }))
      .filter((metric) => metric.label && metric.value);

    const payload: ProjectItem = {
      id: baseSlug,
      number: existing?.number ?? String(projects.length + 1).padStart(2, "0"),
      title,
      subtitle,
      year: projectForm.year.trim() || String(new Date().getFullYear()),
      category: projectForm.category.trim() || "Software",
      description,
      longDescription: projectForm.longDescription.trim() || description,
      highlights: highlights.length > 0 ? highlights : [description],
      architecture: projectForm.architecture.trim() || "Frontend -> Backend -> Storage",
      tech: tech.length > 0 ? tech : ["TypeScript"],
      github: projectForm.github.trim() || undefined,
      live: projectForm.live.trim() || undefined,
      image: projectForm.image.trim() || "/placeholder.svg",
      metrics: metrics.length > 0 ? metrics : [{ label: "Status", value: "Live" }],
      visible: projectForm.visible,
      sortOrder: existing?.sortOrder ?? projects.length,
    };

    setSavingProject(true);
    try {
      await upsertProject(payload);
      toast.success(editingProjectId ? `Updated ${title}.` : `Added ${title}.`);
      setIsProjectModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save project.");
    } finally {
      setSavingProject(false);
    }
  };

  const handleToggleProjectVisibility = async (project: ProjectItem) => {
    try {
      await upsertProject({ ...project, visible: project.visible === false });
      toast.success(
        `${project.visible === false ? "Published" : "Hidden"} ${project.title}.`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update project visibility.");
    }
  };

  const handleMoveProject = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const next = [...projects];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    try {
      await reorderProjects(next);
      toast.success("Project order updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reorder projects.");
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await removeProject(projectId);
      setConfirmDeleteId(null);
      toast.success("Project deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete project.");
    }
  };

  if (authLoading) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <div className="inline-flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Verifying session...</span>
        </div>
      </main>
    );
  }

  if (isSupabaseConfigured && !session) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md editorial-surface rounded-2xl p-8 space-y-6">
          <div className="space-y-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </Link>
            <div className="flex items-center gap-2.5 pt-2">
              <Lock className="w-5 h-5" />
              <h1 className="text-3xl font-semibold tracking-[-0.03em]">Admin Sign In</h1>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Sign in with your Supabase administrator account to manage portfolio sections and
              projects.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="editorial-kicker block">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="sivatejajetti@gmail.com"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="editorial-kicker block">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-foreground"
              />
            </div>

            {authError && (
              <p className="text-sm text-destructive" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-85 transition-opacity disabled:opacity-50"
            >
              {loginSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (isSupabaseConfigured && session && !isAuthorizedAdmin) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg editorial-surface rounded-2xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-destructive">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h1 className="text-2xl font-semibold tracking-[-0.025em]">
              Admin Access Required
            </h1>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Signed in as <span className="font-mono text-foreground">{session.user.email}</span>,
            but this account is not listed in{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-secondary">
              public.portfolio_admins
            </code>
            . Add this email to <code className="font-mono text-xs">portfolio_admins</code> in
            Supabase SQL Editor or sign in with your owner account.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-secondary"
            >
              Return Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background/90 backdrop-blur-md sticky top-0 z-30">
        <div className="editorial-container py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portfolio</span>
            </Link>
            <span className="text-border">/</span>
            <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.02em]">
              Portfolio Admin
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono ${
                source === "supabase"
                  ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                  : "border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10"
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>
                {isSupabaseConfigured ? "Supabase Live CMS" : "Local Browser Preview"}
              </span>
            </span>

            {mounted && (
              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
                className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition-colors"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-border text-xs font-mono uppercase tracking-wider hover:bg-secondary transition-colors"
            >
              <span>View Site</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            {isSupabaseConfigured && session && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-mono uppercase tracking-wider hover:opacity-85 transition-opacity"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="editorial-container py-10 space-y-8 max-w-6xl mx-auto">
        {!isSupabaseConfigured && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-xs uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Local Preview Mode Active
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">
                Changes currently save to this browser&apos;s storage. To persist edits globally for
                every visitor, set{" "}
                <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-background/80">
                  VITE_SUPABASE_URL
                </code>{" "}
                and{" "}
                <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-background/80">
                  VITE_SUPABASE_ANON_KEY
                </code>{" "}
                and run <code className="font-mono text-xs">supabase/schema.sql</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void resetPreviewData().then(() => toast.success("Reset local preview."))}
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-background text-xs font-mono uppercase tracking-wider hover:bg-secondary transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Local</span>
            </button>
          </div>
        )}

        {/* KPI Overview + Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex p-1 rounded-full bg-secondary border border-border self-start">
            <button
              type="button"
              onClick={() => setActiveTab("visibility")}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-mono uppercase tracking-wider transition-colors ${
                activeTab === "visibility"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Visibility ({visibleSectionsCount}/{SECTION_META.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("projects")}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-mono uppercase tracking-wider transition-colors ${
                activeTab === "projects"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Projects ({visibleProjectsCount}/{projects.length})
            </button>
          </div>

          {activeTab === "visibility" ? (
            <button
              type="button"
              disabled={savingVisibility}
              onClick={() => void handleResetVisibility()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border text-xs font-mono uppercase tracking-wider hover:bg-secondary transition-colors self-start md:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Show All Sections</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openNewProjectModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-medium hover:opacity-85 transition-opacity self-start md:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add Project</span>
            </button>
          )}
        </div>

        {/* Tab 1: Component & Route Visibility */}
        {activeTab === "visibility" && (
          <section aria-label="Component Visibility Controls" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SECTION_META.map((item) => {
              const checked = visibility[item.key];
              return (
                <div
                  key={item.key}
                  className="editorial-surface rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-border text-muted-foreground">
                        {item.kind}
                      </span>
                      <Switch
                        checked={checked}
                        disabled={savingVisibility}
                        aria-label={`Toggle ${item.label} visibility`}
                        onCheckedChange={(val) => void handleToggleSection(item.key, val)}
                      />
                    </div>
                    <h2 className="text-xl font-semibold tracking-[-0.02em] pt-1">
                      {item.label}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border/80 text-xs font-mono">
                    <span className="text-muted-foreground">Status</span>
                    <span className={checked ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}>
                      {checked ? "Visible" : "Hidden"}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Tab 2: Projects Manager */}
        {activeTab === "projects" && (
          <section aria-label="Projects Manager" className="space-y-4">
            {projects.length === 0 ? (
              <div className="editorial-surface rounded-2xl p-12 text-center space-y-4">
                <p className="text-lg font-medium">No projects configured yet.</p>
                <button
                  type="button"
                  onClick={openNewProjectModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add First Project</span>
                </button>
              </div>
            ) : (
              projects.map((project, index) => {
                const isVisible = project.visible !== false;
                return (
                  <article
                    key={project.id}
                    className={`editorial-surface rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
                      !isVisible ? "opacity-65" : ""
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start gap-5 flex-1 min-w-0">
                      <div className="w-full sm:w-36 aspect-[16/10] rounded-xl overflow-hidden bg-secondary border border-border shrink-0">
                        <img
                          src={project.image}
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-xs text-muted-foreground">
                            {isVisible ? project.number : "HIDDEN"}
                          </span>
                          <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em]">
                            {project.title}
                          </h2>
                          <span className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-border text-muted-foreground">
                            {project.category}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">
                            {project.year}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-foreground/85">{project.subtitle}</p>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {project.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.tech.slice(0, 6).map((tag) => (
                            <span
                              key={tag}
                              className="font-mono text-[11px] px-2.5 py-0.5 rounded bg-secondary text-secondary-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleMoveProject(index, -1)}
                        disabled={index === 0}
                        aria-label={`Move ${project.title} up`}
                        className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary disabled:opacity-35 transition-colors"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleMoveProject(index, 1)}
                        disabled={index === projects.length - 1}
                        aria-label={`Move ${project.title} down`}
                        className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary disabled:opacity-35 transition-colors"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleProjectVisibility(project)}
                        aria-label={`${isVisible ? "Hide" : "Show"} ${project.title}`}
                        className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full border border-border text-xs font-mono uppercase tracking-wider hover:bg-secondary transition-colors"
                      >
                        {isVisible ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visible</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditProjectModal(project)}
                        aria-label={`Edit ${project.title}`}
                        className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full border border-border text-xs font-mono uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteId === project.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteProject(project.id)}
                            className="px-3 h-9 rounded-full bg-destructive text-destructive-foreground text-xs font-mono uppercase tracking-wider"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            aria-label="Cancel delete"
                            className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(project.id)}
                          aria-label={`Delete ${project.title}`}
                          className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-destructive hover:border-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </section>
        )}
      </main>

      {/* Add / Edit Project Dialog */}
      <Dialog open={isProjectModalOpen} onOpenChange={setIsProjectModalOpen}>
        <DialogContent className="max-w-3xl bg-card text-card-foreground border border-border rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold tracking-[-0.025em]">
              {editingProjectId ? `Edit ${projectForm.title || "Project"}` : "Add New Project"}
            </DialogTitle>
            <DialogDescription>
              Configure project details, case study highlights, links, and preview imagery.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProject} className="space-y-5 pt-2">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="proj-title" className="editorial-kicker block">
                  Title *
                </label>
                <input
                  id="proj-title"
                  type="text"
                  required
                  value={projectForm.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setProjectForm((prev) => ({
                      ...prev,
                      title: nextTitle,
                      id: editingProjectId ? prev.id : slugifyId(nextTitle),
                    }));
                  }}
                  placeholder="Project Name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="proj-id" className="editorial-kicker block">
                  Slug ID
                </label>
                <input
                  id="proj-id"
                  type="text"
                  disabled={Boolean(editingProjectId)}
                  value={projectForm.id}
                  onChange={(e) =>
                    setProjectForm((prev) => ({ ...prev, id: slugifyId(e.target.value) }))
                  }
                  placeholder="auto-generated-slug"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm font-mono disabled:opacity-60"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="proj-subtitle" className="editorial-kicker block">
                  Subtitle *
                </label>
                <input
                  id="proj-subtitle"
                  type="text"
                  required
                  value={projectForm.subtitle}
                  onChange={(e) =>
                    setProjectForm((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                  placeholder="e.g. AI Telemetry & Vision Hub"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="proj-year" className="editorial-kicker block">
                  Year
                </label>
                <input
                  id="proj-year"
                  type="text"
                  value={projectForm.year}
                  onChange={(e) => setProjectForm((prev) => ({ ...prev, year: e.target.value }))}
                  placeholder="2026"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="proj-category" className="editorial-kicker block">
                  Category
                </label>
                <input
                  id="proj-category"
                  type="text"
                  value={projectForm.category}
                  onChange={(e) =>
                    setProjectForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                  placeholder="AI + Full Stack"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="proj-tech" className="editorial-kicker block">
                  Tech Stack (comma-separated)
                </label>
                <input
                  id="proj-tech"
                  type="text"
                  value={projectForm.techText}
                  onChange={(e) =>
                    setProjectForm((prev) => ({ ...prev, techText: e.target.value }))
                  }
                  placeholder="React, TypeScript, Node.js, Python"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm"
                />
              </div>
            </div>

            {/* Image Upload & URL */}
            <div className="p-4 rounded-xl bg-secondary/40 border border-border space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="editorial-kicker">Project Imagery</span>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-medium cursor-pointer hover:opacity-85 transition-opacity">
                  {uploadingImage ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Upload Image</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 items-center">
                <div className="aspect-[16/10] rounded-xl overflow-hidden bg-background border border-border">
                  <img
                    src={projectForm.image || "/placeholder.svg"}
                    alt="Project preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor="proj-image" className="text-xs font-mono text-muted-foreground block">
                    Image URL (auto-filled after upload or paste a URL / public path)
                  </label>
                  <input
                    id="proj-image"
                    type="text"
                    value={projectForm.image}
                    onChange={(e) =>
                      setProjectForm((prev) => ({ ...prev, image: e.target.value }))
                    }
                    placeholder="/vitalme.png or https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-desc" className="editorial-kicker block">
                Short Summary *
              </label>
              <textarea
                id="proj-desc"
                rows={2}
                required
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="One-sentence overview shown on the homepage project list."
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-long-desc" className="editorial-kicker block">
                Case Study Description
              </label>
              <textarea
                id="proj-long-desc"
                rows={3}
                value={projectForm.longDescription}
                onChange={(e) =>
                  setProjectForm((prev) => ({ ...prev, longDescription: e.target.value }))
                }
                placeholder="Detailed description displayed inside the preview panel and modal."
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-arch" className="editorial-kicker block">
                System Flow / Architecture
              </label>
              <input
                id="proj-arch"
                type="text"
                value={projectForm.architecture}
                onChange={(e) =>
                  setProjectForm((prev) => ({ ...prev, architecture: e.target.value }))
                }
                placeholder="React Client -> API -> Database"
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-highlights" className="editorial-kicker block">
                Key Engineering Highlights (one per line)
              </label>
              <textarea
                id="proj-highlights"
                rows={3}
                value={projectForm.highlightsText}
                onChange={(e) =>
                  setProjectForm((prev) => ({ ...prev, highlightsText: e.target.value }))
                }
                placeholder={"Real-time inference pipeline\nRole-based access control"}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm resize-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="editorial-kicker">Key Metrics</span>
                <button
                  type="button"
                  onClick={() =>
                    setProjectForm((prev) => ({
                      ...prev,
                      metrics: [...prev.metrics, { label: "", value: "" }],
                    }))
                  }
                  className="text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground"
                >
                  + Add Metric
                </button>
              </div>
              <div className="space-y-2">
                {projectForm.metrics.map((metric, idx) => (
                  <div key={idx} className="grid grid-cols-11 gap-2 items-center">
                    <input
                      type="text"
                      value={metric.label}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProjectForm((prev) => ({
                          ...prev,
                          metrics: prev.metrics.map((m, i) =>
                            i === idx ? { ...m, label: val } : m
                          ),
                        }));
                      }}
                      placeholder="Label (e.g. Status)"
                      className="col-span-5 px-3 py-2 rounded-xl bg-background border border-border text-xs font-mono"
                    />
                    <input
                      type="text"
                      value={metric.value}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProjectForm((prev) => ({
                          ...prev,
                          metrics: prev.metrics.map((m, i) =>
                            i === idx ? { ...m, value: val } : m
                          ),
                        }));
                      }}
                      placeholder="Value (e.g. Deployed)"
                      className="col-span-5 px-3 py-2 rounded-xl bg-background border border-border text-xs"
                    />
                    <button
                      type="button"
                      aria-label="Remove metric"
                      onClick={() =>
                        setProjectForm((prev) => ({
                          ...prev,
                          metrics: prev.metrics.filter((_, i) => i !== idx),
                        }))
                      }
                      className="col-span-1 h-9 rounded-xl border border-border flex items-center justify-center hover:bg-secondary"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="proj-github" className="editorial-kicker block">
                  GitHub URL
                </label>
                <input
                  id="proj-github"
                  type="url"
                  value={projectForm.github}
                  onChange={(e) =>
                    setProjectForm((prev) => ({ ...prev, github: e.target.value }))
                  }
                  placeholder="https://github.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="proj-live" className="editorial-kicker block">
                  Live URL
                </label>
                <input
                  id="proj-live"
                  type="url"
                  value={projectForm.live}
                  onChange={(e) => setProjectForm((prev) => ({ ...prev, live: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border">
              <label className="inline-flex items-center gap-3 text-sm cursor-pointer">
                <Switch
                  checked={projectForm.visible}
                  onCheckedChange={(checked) =>
                    setProjectForm((prev) => ({ ...prev, visible: checked }))
                  }
                />
                <span>Visible on public portfolio</span>
              </label>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-85 disabled:opacity-50"
                >
                  {savingProject ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{editingProjectId ? "Save Changes" : "Add Project"}</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
