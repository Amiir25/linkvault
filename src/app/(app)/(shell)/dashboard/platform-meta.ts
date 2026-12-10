import {
  AtSign,
  Briefcase,
  Camera,
  CirclePlay,
  Code,
  Globe,
  Link as LinkIcon,
  MessagesSquare,
  Music,
  Pin,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Platform } from "@/generated/prisma/client";

export const PLATFORM_META: Record<Platform, { label: string; icon: LucideIcon }> = {
  YOUTUBE: { label: "YouTube", icon: CirclePlay },
  INSTAGRAM: { label: "Instagram", icon: Camera },
  GITHUB: { label: "GitHub", icon: Code },
  X: { label: "X", icon: AtSign },
  TIKTOK: { label: "TikTok", icon: Music },
  REDDIT: { label: "Reddit", icon: MessagesSquare },
  LINKEDIN: { label: "LinkedIn", icon: Briefcase },
  FACEBOOK: { label: "Facebook", icon: Users },
  PINTEREST: { label: "Pinterest", icon: Pin },
  WEB: { label: "Web", icon: Globe },
  OTHER: { label: "Other", icon: LinkIcon },
};

// Platforms that get a filter chip, in display order
export const PLATFORM_FILTERS = [
  "YOUTUBE",
  "INSTAGRAM",
  "GITHUB",
  "X",
  "TIKTOK",
  "REDDIT",
  "LINKEDIN",
  "WEB",
] as const satisfies readonly Platform[];