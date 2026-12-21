import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_VISIBILITY,
  PROJECTS as DEFAULT_PROJECTS,
  type ProjectItem,
  type SectionVisibility,
} from "@/data/portfolio";
import {
  clearLocalPreview,
  deleteProjectFromCms,
  fetchPortfolioCmsState,
  normalizeProjectsList,
  readLocalPreview,
  saveProjectsToCms,
  saveVisibilityToCms,
} from "@/lib/portfolioCms";
import { isSupabaseConfigured } from "@/lib/supabase";

interface PortfolioContextValue {
  visibility: SectionVisibility;
  projects: ProjectItem[];
  visibleProjects: ProjectItem[];
  source: "supabase" | "local" | "default";
  isLoading: boolean;
  error: string | null;
  refreshPortfolio: () => Promise<void>;
  updateVisibility: (next: SectionVisibility) => Promise<void>;
  upsertProject: (project: ProjectItem) => Promise<void>;
  removeProject: (projectId: string) => Promise<void>;
  reorderProjects: (nextProjects: ProjectItem[]) => Promise<void>;
  resetPreviewData: () => Promise<void>;
}

const DEFAULT_NORMALIZED_PROJECTS = normalizeProjectsList(
  DEFAULT_PROJECTS.map((project, index) => ({
    ...project,
    visible: true,
    sortOrder: index,
  }))
);

const fallbackContextValue: PortfolioContextValue = {
  visibility: DEFAULT_VISIBILITY,
  projects: DEFAULT_NORMALIZED_PROJECTS,
  visibleProjects: DEFAULT_NORMALIZED_PROJECTS,
  source: "default",
  isLoading: false,
  error: null,
  refreshPortfolio: async () => {},
  updateVisibility: async () => {},
  upsertProject: async () => {},
  removeProject: async () => {},
  reorderProjects: async () => {},
  resetPreviewData: async () => {},
};

const PortfolioContext = createContext<PortfolioContextValue>(fallbackContextValue);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [visibility, setVisibility] = useState<SectionVisibility>(DEFAULT_VISIBILITY);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_NORMALIZED_PROJECTS);
  const [source, setSource] = useState<"supabase" | "local" | "default">("default");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshPortfolio = useCallback(async () => {
    if (!isSupabaseConfigured) {
      const local = readLocalPreview();
      if (local) {
        setVisibility(local.visibility);
        setProjects(local.projects);
        setSource("local");
      } else {
        setVisibility(DEFAULT_VISIBILITY);
        setProjects(DEFAULT_NORMALIZED_PROJECTS);
        setSource("default");
      }
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const state = await fetchPortfolioCmsState();
      setVisibility(state.visibility);
      setProjects(state.projects);
      setSource(state.source);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load portfolio settings.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      const local = readLocalPreview();
      if (local) {
        setVisibility(local.visibility);
        setProjects(local.projects);
        setSource("local");
      }
      return;
    }
    void refreshPortfolio();
  }, [refreshPortfolio]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === "portfolio_cms_preview_v1") {
        void refreshPortfolio();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refreshPortfolio]);

  const updateVisibility = useCallback(
    async (next: SectionVisibility) => {
      const saved = await saveVisibilityToCms(next, projects);
      setVisibility(saved);
    },
    [projects]
  );

  const upsertProject = useCallback(
    async (project: ProjectItem) => {
      const exists = projects.some((item) => item.id === project.id);
      const nextList = exists
        ? projects.map((item) => (item.id === project.id ? project : item))
        : [...projects, project];
      const saved = await saveProjectsToCms(nextList, visibility);
      setProjects(saved);
    },
    [projects, visibility]
  );

  const removeProject = useCallback(
    async (projectId: string) => {
      const saved = await deleteProjectFromCms(projectId, projects, visibility);
      setProjects(saved);
    },
    [projects, visibility]
  );

  const reorderProjects = useCallback(
    async (nextProjects: ProjectItem[]) => {
      const saved = await saveProjectsToCms(nextProjects, visibility);
      setProjects(saved);
    },
    [visibility]
  );

  const resetPreviewData = useCallback(async () => {
    clearLocalPreview();
    await refreshPortfolio();
  }, [refreshPortfolio]);

  const visibleProjects = useMemo(
    () => projects.filter((project) => project.visible !== false),
    [projects]
  );

  const value = useMemo<PortfolioContextValue>(
    () => ({
      visibility,
      projects,
      visibleProjects,
      source,
      isLoading,
      error,
      refreshPortfolio,
      updateVisibility,
      upsertProject,
      removeProject,
      reorderProjects,
      resetPreviewData,
    }),
    [
      visibility,
      projects,
      visibleProjects,
      source,
      isLoading,
      error,
      refreshPortfolio,
      updateVisibility,
      upsertProject,
      removeProject,
      reorderProjects,
      resetPreviewData,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
};

export function usePortfolio(): PortfolioContextValue {
  return useContext(PortfolioContext);
}
