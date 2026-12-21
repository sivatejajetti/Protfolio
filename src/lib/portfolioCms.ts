import {
  DEFAULT_VISIBILITY,
  PROJECTS as DEFAULT_PROJECTS,
  type ProjectItem,
  type SectionVisibility,
} from "@/data/portfolio";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const LOCAL_PREVIEW_STORAGE_KEY = "portfolio_cms_preview_v1";
const STORAGE_BUCKET = "portfolio-images";
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

export interface PortfolioCmsState {
  visibility: SectionVisibility;
  projects: ProjectItem[];
  source: "supabase" | "local" | "default";
}

interface DbProjectRow {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  description: string;
  long_description: string;
  highlights: unknown;
  architecture: string;
  tech: unknown;
  github: string | null;
  live: string | null;
  image: string;
  metrics: unknown;
  visible: boolean;
  sort_order: number;
}

export function normalizeProjectsList(projects: ProjectItem[]): ProjectItem[] {
  let visibleCounter = 0;
  return projects.map((project, index) => {
    const isVisible = project.visible !== false;
    if (isVisible) {
      visibleCounter += 1;
    }
    return {
      ...project,
      visible: isVisible,
      sortOrder: index,
      number: isVisible ? String(visibleCounter).padStart(2, "0") : project.number || "--",
    };
  });
}

function getDefaultProjects(): ProjectItem[] {
  return normalizeProjectsList(
    DEFAULT_PROJECTS.map((project, index) => ({
      ...project,
      visible: true,
      sortOrder: index,
    }))
  );
}

function coerceStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function coerceMetrics(value: unknown): { label: string; value: string }[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is { label: string; value: string } =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as { label?: unknown }).label === "string" &&
      typeof (item as { value?: unknown }).value === "string"
  );
}

function mapDbRowToProject(row: DbProjectRow): ProjectItem {
  return {
    id: row.id,
    number: row.number,
    title: row.title,
    subtitle: row.subtitle,
    year: row.year,
    category: row.category,
    description: row.description,
    longDescription: row.long_description,
    highlights: coerceStringArray(row.highlights),
    architecture: row.architecture ?? "",
    tech: coerceStringArray(row.tech),
    github: row.github ?? undefined,
    live: row.live ?? undefined,
    image: row.image,
    metrics: coerceMetrics(row.metrics),
    visible: row.visible,
    sortOrder: row.sort_order,
  };
}

function mapProjectToDbRow(project: ProjectItem, sortOrder: number): Omit<DbProjectRow, "created_at" | "updated_at"> {
  return {
    id: project.id,
    number: project.number,
    title: project.title,
    subtitle: project.subtitle,
    year: project.year,
    category: project.category,
    description: project.description,
    long_description: project.longDescription,
    highlights: project.highlights,
    architecture: project.architecture,
    tech: project.tech,
    github: project.github?.trim() ? project.github.trim() : null,
    live: project.live?.trim() ? project.live.trim() : null,
    image: project.image,
    metrics: project.metrics,
    visible: project.visible !== false,
    sort_order: sortOrder,
  };
}

export function sanitizeVisibility(raw: unknown): SectionVisibility {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_VISIBILITY };
  }
  const record = raw as Partial<Record<keyof SectionVisibility, unknown>>;
  return {
    hero: typeof record.hero === "boolean" ? record.hero : DEFAULT_VISIBILITY.hero,
    projects: typeof record.projects === "boolean" ? record.projects : DEFAULT_VISIBILITY.projects,
    about: typeof record.about === "boolean" ? record.about : DEFAULT_VISIBILITY.about,
    skills: typeof record.skills === "boolean" ? record.skills : DEFAULT_VISIBILITY.skills,
    experience:
      typeof record.experience === "boolean" ? record.experience : DEFAULT_VISIBILITY.experience,
    education:
      typeof record.education === "boolean" ? record.education : DEFAULT_VISIBILITY.education,
    contact: typeof record.contact === "boolean" ? record.contact : DEFAULT_VISIBILITY.contact,
    graphify: typeof record.graphify === "boolean" ? record.graphify : DEFAULT_VISIBILITY.graphify,
    resume: typeof record.resume === "boolean" ? record.resume : DEFAULT_VISIBILITY.resume,
  };
}

function getSafeStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    const storage = window.localStorage;
    if (
      storage &&
      typeof storage.getItem === "function" &&
      typeof storage.setItem === "function" &&
      typeof storage.removeItem === "function"
    ) {
      return storage;
    }
  } catch {
    return null;
  }
  return null;
}

export function readLocalPreview(): PortfolioCmsState | null {
  const storage = getSafeStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(LOCAL_PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      visibility?: unknown;
      projects?: ProjectItem[];
    };
    return {
      visibility: sanitizeVisibility(parsed.visibility),
      projects:
        Array.isArray(parsed.projects) && parsed.projects.length > 0
          ? normalizeProjectsList(parsed.projects)
          : getDefaultProjects(),
      source: "local",
    };
  } catch {
    return null;
  }
}

function writeLocalPreview(visibility: SectionVisibility, projects: ProjectItem[]): void {
  const storage = getSafeStorage();
  if (!storage) return;
  storage.setItem(
    LOCAL_PREVIEW_STORAGE_KEY,
    JSON.stringify({ visibility, projects: normalizeProjectsList(projects) })
  );
}

export function clearLocalPreview(): void {
  const storage = getSafeStorage();
  if (!storage) return;
  storage.removeItem(LOCAL_PREVIEW_STORAGE_KEY);
}

export async function fetchPortfolioCmsState(): Promise<PortfolioCmsState> {
  if (!isSupabaseConfigured || !supabase) {
    return (
      readLocalPreview() ?? {
        visibility: { ...DEFAULT_VISIBILITY },
        projects: getDefaultProjects(),
        source: "default",
      }
    );
  }

  const [settingsResult, projectsResult] = await Promise.all([
    supabase.from("portfolio_settings").select("visibility").eq("id", "default").maybeSingle(),
    supabase
      .from("portfolio_projects")
      .select(
        "id, number, title, subtitle, year, category, description, long_description, highlights, architecture, tech, github, live, image, metrics, visible, sort_order"
      )
      .order("sort_order", { ascending: true }),
  ]);

  if (settingsResult.error) {
    throw new Error(settingsResult.error.message);
  }
  if (projectsResult.error) {
    throw new Error(projectsResult.error.message);
  }

  const visibility = settingsResult.data
    ? sanitizeVisibility(settingsResult.data.visibility)
    : { ...DEFAULT_VISIBILITY };

  const mappedProjects = Array.isArray(projectsResult.data) && projectsResult.data.length > 0
    ? normalizeProjectsList((projectsResult.data as DbProjectRow[]).map(mapDbRowToProject))
    : getDefaultProjects();

  return {
    visibility,
    projects: mappedProjects,
    source: "supabase",
  };
}

export async function saveVisibilityToCms(
  visibility: SectionVisibility,
  currentProjects: ProjectItem[]
): Promise<SectionVisibility> {
  const sanitized = sanitizeVisibility(visibility);

  if (!isSupabaseConfigured || !supabase) {
    writeLocalPreview(sanitized, currentProjects);
    return sanitized;
  }

  const { error } = await supabase.from("portfolio_settings").upsert(
    {
      id: "default",
      visibility: sanitized,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(error.message);
  }

  return sanitized;
}

export async function saveProjectsToCms(
  projects: ProjectItem[],
  visibility: SectionVisibility
): Promise<ProjectItem[]> {
  const normalized = normalizeProjectsList(projects);

  if (!isSupabaseConfigured || !supabase) {
    writeLocalPreview(visibility, normalized);
    return normalized;
  }

  const rows = normalized.map((project, index) => ({
    ...mapProjectToDbRow(project, index),
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from("portfolio_projects")
    .upsert(rows, { onConflict: "id" });

  if (error) {
    throw new Error(error.message);
  }

  return normalized;
}

export async function deleteProjectFromCms(
  projectId: string,
  remainingProjects: ProjectItem[],
  visibility: SectionVisibility
): Promise<ProjectItem[]> {
  const normalized = normalizeProjectsList(
    remainingProjects.filter((project) => project.id !== projectId)
  );

  if (!isSupabaseConfigured || !supabase) {
    writeLocalPreview(visibility, normalized);
    return normalized;
  }

  const { error } = await supabase.from("portfolio_projects").delete().eq("id", projectId);
  if (error) {
    throw new Error(error.message);
  }

  if (normalized.length > 0) {
    await saveProjectsToCms(normalized, visibility);
  }

  return normalized;
}

export async function uploadProjectImageFile(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Unsupported image format. Please upload PNG, JPG, WebP, GIF, or SVG.");
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("Image exceeds the 5 MB size limit.");
  }

  if (!isSupabaseConfigured || !supabase) {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Could not read selected image file."));
        }
      };
      reader.onerror = () => reject(new Error("Could not read selected image file."));
      reader.readAsDataURL(file);
    });
  }

  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
  const filePath = `projects/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: "31536000",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error("Failed to obtain public URL for uploaded image.");
  }

  return data.publicUrl;
}

export async function verifyAdminAccess(email: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) {
    return true;
  }

  const { data, error } = await supabase
    .from("portfolio_admins")
    .select("email")
    .ilike("email", email.trim())
    .maybeSingle();

  if (error) {
    return false;
  }

  return Boolean(data?.email);
}
