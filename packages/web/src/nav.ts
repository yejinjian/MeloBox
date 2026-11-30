import type { Component } from "vue";
import {
  Bell,
  BookOpen,
  CalendarClock,
  MessageSquare,
  Settings,
  Sparkles,
} from "lucide-vue-next";

export interface NavItem {
  name: string;
  label: string;
  to: string;
  icon: Component;
  match: (path: string) => boolean;
}

export const mainNav: NavItem[] = [
  {
    name: "sessions",
    label: "会话",
    to: "/sessions",
    icon: MessageSquare,
    match: (p) => p.startsWith("/sessions"),
  },
  {
    name: "jobs",
    label: "定时任务",
    to: "/jobs",
    icon: CalendarClock,
    match: (p) => p.startsWith("/jobs"),
  },
  {
    name: "notifications",
    label: "通知",
    to: "/notifications",
    icon: Bell,
    match: (p) => p.startsWith("/notifications"),
  },
  {
    name: "skills",
    label: "技能库",
    to: "/skills",
    icon: Sparkles,
    match: (p) => p.startsWith("/skills"),
  },
  {
    name: "wiki",
    label: "知识库",
    to: "/wiki",
    icon: BookOpen,
    match: (p) => p.startsWith("/wiki"),
  },
  {
    name: "settings",
    label: "设置",
    to: "/settings",
    icon: Settings,
    match: (p) => p.startsWith("/settings"),
  },
];
