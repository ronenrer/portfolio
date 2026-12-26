import type { ComponentType, ReactNode } from "react";

export type Project = {
  title: string;
  id: string;
  tag: string;
  type: string;
  span: string;
};

export type HomeSectionProps = {
  onProjectClick?: (project: Project) => void;
};

export type HomeSectionEntry = {
  id: string;
  Component: ComponentType<HomeSectionProps>;
};

export type ArchitectPanelProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export type BentoCardProps = {
  project: Project;
  idx: number;
  onClick: (project: Project) => void;
};

export type ProjectModalProps = {
  project: Project | null;
  onClose: () => void;
};

export type SystemNodeId =
  | "client"
  | "gateway"
  | "engine"
  | "db"
  | "worker"
  | "analytics"
  | "cache"
  | "auth"
  | "queue"
  | "storage";

export type SystemNodeInfo = {
  cx: number;
  cy: number;
  label: string;
  desc: string;
};
