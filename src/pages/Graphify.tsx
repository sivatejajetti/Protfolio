import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  ArrowUpRight,
  Github,
  Code2,
  Database,
  Cpu,
  Layers,
  Activity,
  GitCommitHorizontal,
  FolderGit2,
  Terminal,
  Smartphone,
  Shield,
  TrendingUp,
  Info,
  Radio,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import { PROFILE } from "@/data/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";

interface GraphNode {
  id: string;
  label: string;
  type: "project" | "skill";
  x: number;
  y: number;
  category?: string;
  level?: number;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  details: string;
  link?: string;
  git?: string;
  stats?: Record<string, string>;
}

interface LinkEdge {
  source: string;
  target: string;
}

const NODES_DATA: GraphNode[] = [
  {
    id: "p-vitalme",
    label: "VitalMe",
    type: "project",
    x: 165,
    y: 80,
    icon: Activity,
    desc: "Wearable health telemetry & computer-vision rep tracker.",
    details:
      "End-to-end fitness platform syncing Google Fit metrics, sleep telemetry, Gemini AI coaching, and MediaPipe/YOLO pushup form validation.",
    link: "https://vitalme.vercel.app",
    git: "https://github.com/mrsivateja/VitalMe",
    stats: {
      State: "Production",
      APIs: "Google Fit, Gemini",
      Vision: "MediaPipe + YOLO",
      Stack: "MERN",
    },
  },
  {
    id: "p-mrcypher",
    label: "Mr.Cypher",
    type: "project",
    x: 165,
    y: 175,
    icon: Shield,
    desc: "Interactive cryptography & ethical cracking sandbox.",
    details:
      "Visualizes Caesar, Vigenère, Playfair, AES, DES, MD5, and SHA-256 transformations with an interactive virtual cracking console.",
    link: "https://mrcypher.vercel.app",
    git: "https://github.com/sivatejajetti/Mr.Cypher",
    stats: {
      State: "Production",
      Runtime: "Client-Side TS",
      Engine: "CryptoJS",
      Motion: "Framer Motion",
    },
  },
  {
    id: "p-college360",
    label: "College360",
    type: "project",
    x: 165,
    y: 270,
    icon: Layers,
    desc: "University ERP with geofenced classroom attendance.",
    details:
      "Multi-tenant RBAC campus management system featuring coordinate geofence verification, digital ID generation, and a Gemini AI assistant.",
    git: "https://github.com/sandeep2409-gitch/college360",
    stats: {
      Domain: "Campus ERP",
      Auth: "Multi-Tenant RBAC",
      Database: "SQLite3",
      AI: "Gemini Assistant",
    },
  },
  {
    id: "p-farmdirect",
    label: "Farm Direct",
    type: "project",
    x: 165,
    y: 365,
    icon: TrendingUp,
    desc: "D2C agriculture portal with YOLO11 crop grading.",
    details:
      "Next.js 15 & React 19 platform pairing voice-first crop commerce with YOLO11 quality grading and KisanGPT routed via NVIDIA NIM.",
    link: "https://tejafarmdirect.vercel.app",
    git: "https://github.com/sivatejajetti/FarmDirect",
    stats: {
      Stack: "Next.js 15 / React 19",
      Vision: "YOLO11",
      Inference: "NVIDIA NIM",
      Status: "Deployed",
    },
  },
  {
    id: "p-portfolio",
    label: "Portfolio",
    type: "project",
    x: 165,
    y: 450,
    icon: Code2,
    desc: "Swiss editorial showcase & live telemetry hub.",
    details:
      "Built in React, TypeScript, and Tailwind CSS with dual-theme architecture, interactive case studies, and live GitHub telemetry.",
    link: "https://tejajetti.me",
    git: "https://github.com/sivatejajetti/protfolio",
    stats: {
      Design: "Swiss Editorial",
      Themes: "Light + Dark",
      Charts: "Recharts + SVG",
      Responsive: "Full",
    },
  },
  // Skill Nodes
  {
    id: "s-react",
    label: "React / Next.js",
    type: "skill",
    x: 535,
    y: 75,
    category: "Frontend Architecture",
    level: 90,
    icon: Code2,
    desc: "Component systems, TypeScript, App Router, SSR, and Framer Motion.",
    details:
      "Core interface layer across every shipped project—structuring responsive editorial layouts, accessible dialogs, and smooth state choreography.",
  },
  {
    id: "s-nodejs",
    label: "Node.js & Express",
    type: "skill",
    x: 535,
    y: 160,
    category: "Backend Services",
    level: 82,
    icon: Terminal,
    desc: "REST APIs, OAuth integrations, middleware pipelines, and RBAC.",
    details:
      "Powering backend workflows for VitalMe and College360 including session security, third-party API orchestration, and telemetry ingestion.",
  },
  {
    id: "s-db",
    label: "MongoDB & SQLite",
    type: "skill",
    x: 535,
    y: 245,
    category: "Data Layer",
    level: 78,
    icon: Database,
    desc: "Schema modeling, relational queries, local-first SQLite, and Mongoose.",
    details:
      "Designing structured persistence layers ranging from cloud document stores for wearable logs to lightweight relational academic records.",
  },
  {
    id: "s-ai",
    label: "Gemini / YOLO / NIM",
    type: "skill",
    x: 535,
    y: 330,
    category: "Applied AI & Vision",
    level: 80,
    icon: Cpu,
    desc: "LLM workflows, computer vision pose estimation, and edge crop detection.",
    details:
      "Integrating Gemini assistants, MediaPipe pose pipelines, YOLO11 grading models, and NVIDIA NIM endpoints into practical web apps.",
  },
  {
    id: "s-security",
    label: "Crypto & Systems",
    type: "skill",
    x: 535,
    y: 415,
    category: "Security & Core CS",
    level: 75,
    icon: Smartphone,
    desc: "Applied ciphers, hashing, Java/C fundamentals, and vulnerability assessment.",
    details:
      "Grounded in EduSkills ethical hacking coursework and implemented directly inside Mr.Cypher's cryptographic visualization engine.",
  },
];

const LINKS_DATA: LinkEdge[] = [
  { source: "p-vitalme", target: "s-react" },
  { source: "p-vitalme", target: "s-nodejs" },
  { source: "p-vitalme", target: "s-db" },
  { source: "p-vitalme", target: "s-ai" },

  { source: "p-mrcypher", target: "s-react" },
  { source: "p-mrcypher", target: "s-security" },

  { source: "p-college360", target: "s-react" },
  { source: "p-college360", target: "s-nodejs" },
  { source: "p-college360", target: "s-db" },
  { source: "p-college360", target: "s-ai" },

  { source: "p-farmdirect", target: "s-react" },
  { source: "p-farmdirect", target: "s-db" },
  { source: "p-farmdirect", target: "s-ai" },

  { source: "p-portfolio", target: "s-react" },
];

const WEEKLY_FLOW_DATA = [
  { day: "Mon", build: 4.5, research: 2.0 },
  { day: "Tue", build: 5.5, research: 1.5 },
  { day: "Wed", build: 3.5, research: 3.0 },
  { day: "Thu", build: 6.0, research: 2.0 },
  { day: "Fri", build: 7.0, research: 1.2 },
  { day: "Sat", build: 2.5, research: 4.0 },
  { day: "Sun", build: 3.0, research: 3.5 },
];

const TECH_PIE_DATA = [
  { name: "React / Next.js", value: 36, color: "#0b0b0b", darkColor: "#f5f5f4" },
  { name: "AI / Vision / LLMs", value: 24, color: "#10b981", darkColor: "#34d399" },
  { name: "Node.js / APIs", value: 18, color: "#52525b", darkColor: "#a1a1aa" },
  { name: "Databases & SQL", value: 12, color: "#a1a1aa", darkColor: "#52525b" },
  { name: "Security / Systems", value: 10, color: "#d4d4d8", darkColor: "#3f3f46" },
];

const Graphify: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<GraphNode>(NODES_DATA[0]);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [time, setTime] = useState(0);
  const [heatmapType, setHeatmapType] = useState<"commits" | "hours">("commits");

  const [githubRepos, setGithubRepos] = useState<number>(8);
  const [githubCommits, setGithubCommits] = useState<string>("840+");
  const [realCommitsMap, setRealCommitsMap] = useState<Record<string, number>>({});
  const [feedState, setFeedState] = useState<"loading" | "live" | "fallback">("loading");
  const [mounted, setMounted] = useState(false);

  const { resolvedTheme } = useTheme();
  const { visibility, visibleProjects } = usePortfolio();
  const isDark = mounted && resolvedTheme === "dark";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchGitHubData = async () => {
      try {
        const [profileRes, eventsRes, searchRes] = await Promise.all([
          fetch("https://api.github.com/users/sivatejajetti"),
          fetch("https://api.github.com/users/sivatejajetti/events"),
          fetch("https://api.github.com/search/commits?q=author:sivatejajetti"),
        ]);

        if (!active) return;

        let gotLive = false;

        if (profileRes.ok) {
          const profileData = await profileRes.json();
          if (typeof profileData.public_repos === "number") {
            setGithubRepos(profileData.public_repos);
            gotLive = true;
          }
        }

        if (eventsRes.ok) {
          const eventsData = await eventsRes.json();
          if (Array.isArray(eventsData)) {
            const commitsMap: Record<string, number> = {};
            eventsData.forEach((event: { type?: string; created_at?: string; payload?: { commits?: unknown[]; size?: number } }) => {
              if (event.type === "PushEvent" && event.created_at) {
                const date = new Date(event.created_at);
                const dateString = date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
                const count =
                  event.payload?.commits?.length ?? event.payload?.size ?? 1;
                commitsMap[dateString] = (commitsMap[dateString] || 0) + count;
              }
            });
            setRealCommitsMap(commitsMap);
            gotLive = true;
          }
        }

        if (searchRes.ok) {
          const searchData = await searchRes.json();
          if (typeof searchData.total_count === "number") {
            setGithubCommits(searchData.total_count.toString());
            gotLive = true;
          }
        }

        setFeedState(gotLive ? "live" : "fallback");
      } catch {
        if (active) setFeedState("fallback");
      }
    };

    fetchGitHubData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let frameId: number;
    const tick = () => {
      setTime((prev) => prev + 0.025);
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const animatedNodes = useMemo(
    () =>
      NODES_DATA.map((node) => ({
        ...node,
        x: node.x + Math.cos(time + node.x * 0.04) * 2.5,
        y: node.y + Math.sin(time + node.y * 0.04) * 4,
      })),
    [time]
  );

  const animatedLinks = useMemo(
    () =>
      LINKS_DATA.map((link) => {
        const src = animatedNodes.find((n) => n.id === link.source);
        const tgt = animatedNodes.find((n) => n.id === link.target);
        return {
          sourceId: link.source,
          targetId: link.target,
          x1: src?.x ?? 0,
          y1: src?.y ?? 0,
          x2: tgt?.x ?? 0,
          y2: tgt?.y ?? 0,
        };
      }),
    [animatedNodes]
  );

  const isNodeConnected = (nodeId: string) => {
    if (!hoveredNodeId) return true;
    if (nodeId === hoveredNodeId) return true;
    return LINKS_DATA.some(
      (l) =>
        (l.source === hoveredNodeId && l.target === nodeId) ||
        (l.target === hoveredNodeId && l.source === nodeId)
    );
  };

  const isEdgeActive = (sourceId: string, targetId: string) => {
    if (!hoveredNodeId) return true;
    return sourceId === hoveredNodeId || targetId === hoveredNodeId;
  };

  const contributionGrid = useMemo(() => {
    const seed = heatmapType === "commits" ? 7 : 4;
    const grid: { commits: number; date: string; level: number }[] = [];
    const cutoffDate = mounted ? new Date() : null;
    if (cutoffDate) {
      cutoffDate.setDate(cutoffDate.getDate() - 90);
    }

    for (let i = 0; i < 182; i++) {
      let dateString = `Day ${i + 1}`;
      let commits = 0;
      let isWithinLiveWindow = false;

      if (mounted && cutoffDate) {
        const date = new Date();
        date.setDate(date.getDate() - (182 - i));
        dateString = date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        isWithinLiveWindow = feedState === "live" && date >= cutoffDate;
      }

      if (isWithinLiveWindow) {
        commits = realCommitsMap[dateString] || 0;
      } else {
        const hash = Math.sin(i * 12.3) * Math.cos(i * 7.9);
        if (hash > 0.6) commits = Math.floor(Math.abs(hash) * seed) + 1;
        else if (hash > 0.2) commits = Math.floor(Math.abs(hash) * 3);
      }

      let level = 0;
      if (commits > 0) {
        if (commits <= 2) level = 1;
        else if (commits <= 4) level = 2;
        else if (commits <= 6) level = 3;
        else level = 4;
      }

      grid.push({ commits, date: dateString, level });
    }
    return grid;
  }, [heatmapType, feedState, realCommitsMap, mounted]);

  const heatmapCellClass = (level: number) => {
    if (level === 0) return "bg-secondary/70 border border-border/60";
    if (level === 1) return "bg-emerald-500/25 border border-emerald-500/30";
    if (level === 2) return "bg-emerald-500/50 border border-emerald-500/50";
    if (level === 3) return "bg-emerald-500/75 border border-emerald-500/75";
    return "bg-emerald-500 border border-emerald-500";
  };

  const chartStroke = isDark ? "#f5f5f4" : "#0b0b0b";
  const chartAccent = isDark ? "#34d399" : "#10b981";
  const tooltipStyle = {
    backgroundColor: isDark ? "#121212" : "#ffffff",
    border: isDark ? "1px solid #27272a" : "1px solid #e4e4e7",
    borderRadius: "12px",
    fontSize: "12px",
    fontFamily: "JetBrains Mono, monospace",
    color: isDark ? "#f5f5f4" : "#0b0b0b",
  };

  if (!visibility.graphify) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="min-h-[80vh] flex items-center justify-center px-6 pt-24">
          <div className="max-w-md text-center space-y-4">
            <p className="editorial-kicker">Graphify</p>
            <h1 className="text-4xl font-semibold tracking-[-0.03em]">Currently Hidden</h1>
            <p className="text-sm text-muted-foreground">
              The Graphify view is currently hidden in portfolio visibility settings.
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
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="pt-28 pb-24">
        <div className="editorial-container space-y-12 sm:space-y-16">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
            <div className="space-y-3">
              <Link
                to="/"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Portfolio</span>
              </Link>
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.04em]">
                Graphify
              </h1>
              <p className="text-base sm:text-xl text-muted-foreground max-w-2xl">
                Architecture dependency graph linking shipped applications to core engineering
                capabilities, paired with live GitHub telemetry.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="px-4 py-2.5 rounded-full border border-border bg-card inline-flex items-center gap-2 text-xs sm:text-sm font-mono">
                <Radio
                  className={`w-3.5 h-3.5 ${
                    feedState === "live"
                      ? "text-emerald-500 animate-pulse"
                      : feedState === "loading"
                      ? "text-muted-foreground animate-spin"
                      : "text-amber-500"
                  }`}
                />
                <span>
                  {feedState === "live"
                    ? "Live GitHub Feed"
                    : feedState === "loading"
                    ? "Syncing GitHub..."
                    : "Cached Simulation"}
                </span>
              </div>

              <a
                href={PROFILE.socials[0].href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium inline-flex items-center gap-2 hover:opacity-85 transition-opacity"
              >
                <Github className="w-3.5 h-3.5" />
                <span>@sivatejajetti</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              {
                label: "GitHub Commits",
                value: githubCommits,
                note: feedState === "live" ? "Live author search count" : "Baseline estimate",
                icon: GitCommitHorizontal,
              },
              {
                label: "Public Repos",
                value: githubRepos.toString(),
                note: feedState === "live" ? "Fetched from GitHub API" : "Active repositories",
                icon: FolderGit2,
              },
              {
                label: "Flagship Builds",
                value: String(visibleProjects.length).padStart(2, "0"),
                note: "AI, Security, ERP & D2C",
                icon: Layers,
              },
              {
                label: "Build Hours",
                value: "650+",
                note: "Prototyping & deployment",
                icon: Code2,
              },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="editorial-surface rounded-2xl p-5 sm:p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="editorial-kicker">{stat.label}</span>
                  <stat.icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <p className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] tabular-nums">
                  {stat.value}
                </p>
                <p className="text-sm sm:text-base text-muted-foreground">{stat.note}</p>
              </motion.div>
            ))}
          </div>

          {/* Interactive Relation Graph + Inspector */}
          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 editorial-surface rounded-2xl p-5 sm:p-6 flex flex-col min-h-[500px]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4 mb-4">
                <div>
                  <h2 className="editorial-kicker">Dependency Graph</h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Projects linked to underlying engineering layers
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-foreground inline-block" />
                    Project
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    Capability
                  </span>
                </div>
              </div>

              <div className="relative flex-1 rounded-xl bg-secondary/35 border border-border/80 overflow-hidden min-h-[410px]">
                <svg
                  className="w-full h-full absolute inset-0 select-none"
                  viewBox="0 0 700 505"
                  preserveAspectRatio="xMidYMid meet"
                  role="img"
                  aria-label="Architecture dependency graph connecting VitalMe, Mr.Cypher, College360, Farm Direct, and Portfolio to React, Node.js, MongoDB, AI, and Security layers"
                >
                  <title>Project and Capability Dependency Graph</title>
                  {animatedLinks.map((link, idx) => {
                    const active = isEdgeActive(link.sourceId, link.targetId);
                    const hovering = hoveredNodeId !== null;
                    return (
                      <path
                        key={`${link.sourceId}-${link.targetId}-${idx}`}
                        d={`M ${link.x1} ${link.y1} C ${(link.x1 + link.x2) / 2} ${link.y1}, ${(link.x1 + link.x2) / 2} ${link.y2}, ${link.x2} ${link.y2}`}
                        fill="none"
                        stroke={
                          active && hovering
                            ? chartAccent
                            : isDark
                            ? "rgba(255,255,255,0.16)"
                            : "rgba(11,11,11,0.15)"
                        }
                        strokeWidth={active && hovering ? 2.2 : 1.1}
                        strokeDasharray={active ? "none" : "4,4"}
                        className="transition-all duration-300"
                      />
                    );
                  })}

                  {animatedNodes.map((node) => {
                    const active = isNodeConnected(node.id);
                    const isHovered = hoveredNodeId === node.id;
                    const isSelected = selectedNode.id === node.id;
                    const isProject = node.type === "project";

                    return (
                      <g
                        key={node.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedNode(node)}
                        onMouseEnter={() => setHoveredNodeId(node.id)}
                        onMouseLeave={() => setHoveredNodeId(null)}
                        opacity={active ? 1 : 0.2}
                      >
                        {isSelected && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={23}
                            fill="none"
                            stroke={isProject ? chartStroke : chartAccent}
                            strokeWidth={1.5}
                            strokeOpacity={0.45}
                          />
                        )}

                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isHovered ? 18 : 15}
                          fill={isDark ? "#0a0a0a" : "#f5f5f4"}
                          stroke={isProject ? chartStroke : chartAccent}
                          strokeWidth={isHovered || isSelected ? 2.2 : 1.5}
                          className="transition-all duration-200"
                        />

                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={6.5}
                          fill={isProject ? chartStroke : chartAccent}
                        />

                        <text
                          x={node.x}
                          y={node.y - (isHovered ? 24 : 21)}
                          textAnchor="middle"
                          fill={
                            isSelected || isHovered
                              ? isDark
                                ? "#f5f5f4"
                                : "#0b0b0b"
                              : isDark
                              ? "#a1a1aa"
                              : "#52525b"
                          }
                          fontSize={11}
                          fontWeight={isSelected ? 600 : 500}
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 bg-background/85 backdrop-blur-sm border border-border rounded-lg px-3.5 py-2 text-[11px] font-mono text-muted-foreground pointer-events-none">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>Hover to trace connections · Click any node to inspect</span>
                </div>
              </div>
            </div>

            {/* Node Inspector Panel */}
            <div className="lg:col-span-4 editorial-surface rounded-2xl p-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <h2 className="editorial-kicker">Node Inspector</h2>
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-border">
                    {selectedNode.type}
                  </span>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-secondary border border-border flex items-center justify-center shrink-0">
                    <selectedNode.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold tracking-[-0.025em]">
                      {selectedNode.label}
                    </h3>
                    {selectedNode.category && (
                      <p className="font-mono text-xs text-muted-foreground mt-0.5">
                        {selectedNode.category}
                      </p>
                    )}
                  </div>
                </div>

                <p className="text-base text-foreground/90 leading-relaxed">
                  {selectedNode.desc}
                </p>

                <div className="p-4 rounded-xl bg-secondary/50 border border-border text-sm text-muted-foreground leading-relaxed">
                  {selectedNode.details}
                </div>

                {selectedNode.type === "skill" && selectedNode.level && (
                  <div className="space-y-2 pt-1">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-muted-foreground">Depth</span>
                      <span className="font-semibold">{selectedNode.level}%</span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        key={selectedNode.id}
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedNode.level}%` }}
                        transition={{ duration: 0.5 }}
                        className="h-full bg-emerald-500 rounded-full"
                      />
                    </div>
                  </div>
                )}

                {selectedNode.type === "project" && selectedNode.stats && (
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    {Object.entries(selectedNode.stats).map(([k, v]) => (
                      <div
                        key={k}
                        className="p-2.5 rounded-xl bg-secondary/50 border border-border/70"
                      >
                        <span className="block font-mono text-[10px] uppercase text-muted-foreground">
                          {k}
                        </span>
                        <span className="text-xs font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedNode.type === "project" && (
                <div className="flex flex-wrap gap-2.5 pt-4 border-t border-border">
                  {selectedNode.git && (
                    <a
                      href={selectedNode.git}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-border text-xs font-medium hover:bg-secondary transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Repo</span>
                    </a>
                  )}
                  {selectedNode.link && (
                    <a
                      href={selectedNode.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-medium hover:opacity-85 transition-opacity"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 26-Week Contribution Matrix */}
          <div className="editorial-surface rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="editorial-kicker">Contribution Matrix</h2>
                <p className="text-xs text-muted-foreground mt-1">
                  26-week coding cadence ({feedState === "live" ? "recent 90d synced via GitHub Events" : "deterministic simulation"})
                </p>
              </div>
              <div className="inline-flex p-1 rounded-full bg-secondary border border-border self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setHeatmapType("commits")}
                  className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    heatmapType === "commits"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Commits
                </button>
                <button
                  type="button"
                  onClick={() => setHeatmapType("hours")}
                  className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    heatmapType === "hours"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Hours
                </button>
              </div>
            </div>

            <div className="overflow-x-auto pb-1">
              <div className="flex flex-col gap-[3px] min-w-[680px]">
                {Array.from({ length: 7 }).map((_, rIndex) => (
                  <div key={rIndex} className="flex gap-[3px]">
                    <div className="w-8 font-mono text-[10px] text-muted-foreground flex items-center">
                      {rIndex === 1 ? "Mon" : rIndex === 3 ? "Wed" : rIndex === 5 ? "Fri" : ""}
                    </div>
                    {Array.from({ length: 26 }).map((_, cIndex) => {
                      const dayIdx = cIndex * 7 + rIndex;
                      const dayData = contributionGrid[dayIdx] || {
                        commits: 0,
                        date: "",
                        level: 0,
                      };
                      return (
                        <div
                          key={cIndex}
                          title={`${dayData.commits} ${heatmapType === "commits" ? "commits" : "hrs"} on ${dayData.date}`}
                          className={`w-[14px] h-[14px] rounded-[3px] transition-transform hover:scale-125 ${heatmapCellClass(
                            dayData.level
                          )}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span>Past 26 weeks</span>
              <div className="flex items-center gap-1.5">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((lvl) => (
                  <span
                    key={lvl}
                    className={`w-3 h-3 rounded-[3px] inline-block ${heatmapCellClass(lvl)}`}
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </div>

          {/* Analytics Row */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="editorial-surface rounded-2xl p-6 space-y-5">
              <div className="border-b border-border pb-4 flex items-center justify-between">
                <div>
                  <h2 className="editorial-kicker">Weekly Cadence</h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Average build vs. AI research hours
                  </p>
                </div>
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
              </div>

              <div className="h-[260px]">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={WEEKLY_FLOW_DATA}
                      margin={{ top: 10, right: 10, left: -24, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="edBuild" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={chartStroke} stopOpacity={0.22} />
                          <stop offset="95%" stopColor={chartStroke} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="edResearch" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={chartAccent} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={chartAccent} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="day"
                        stroke="#888888"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#888888"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        unit="h"
                      />
                      <RechartsTooltip contentStyle={tooltipStyle} />
                      <Area
                        type="monotone"
                        dataKey="build"
                        name="Full Stack Build"
                        stroke={chartStroke}
                        fillOpacity={1}
                        fill="url(#edBuild)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="research"
                        name="AI & Vision"
                        stroke={chartAccent}
                        fillOpacity={1}
                        fill="url(#edResearch)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full" aria-hidden="true" />
                )}
              </div>
            </div>

            <div className="editorial-surface rounded-2xl p-6 space-y-5">
              <div className="border-b border-border pb-4 flex items-center justify-between">
                <div>
                  <h2 className="editorial-kicker">Stack Distribution</h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Estimated weight across primary engineering domains
                  </p>
                </div>
                <Terminal className="w-4 h-4 text-muted-foreground" />
              </div>

              <div className="h-[260px]">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={TECH_PIE_DATA}
                        cx="50%"
                        cy="48%"
                        innerRadius={62}
                        outerRadius={86}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {TECH_PIE_DATA.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={isDark ? entry.darkColor : entry.color}
                            stroke="transparent"
                          />
                        ))}
                      </Pie>
                      <RechartsTooltip contentStyle={tooltipStyle} />
                      <Legend
                        verticalAlign="bottom"
                        height={36}
                        iconType="circle"
                        iconSize={8}
                        formatter={(val) => (
                          <span className="text-[11px] font-mono text-muted-foreground">
                            {val}
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full" aria-hidden="true" />
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Graphify;
