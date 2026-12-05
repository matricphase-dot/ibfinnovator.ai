"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Flag,
  Bell,
  Lightbulb,
  PanelLeftClose,
  PanelLeft,
  Sparkles,
  MessageSquare,
  Users,
  CalendarDays,
  FileCheck2,
  Bookmark,
  BarChart3,
  UserCircle2,
  BriefcaseBusiness,
  Compass,
  Presentation,
  Settings,
  Ticket,
} from "lucide-react";
import { isReferralAdminEmail, MARKETING_ORIGIN } from "@/lib/auth/domain";
import { IbfWorkspaceSwitcher } from "./ibf-workspace-switcher";
import { IbfProjectTree } from "./ibf-project-tree";
import { IbfUserMenu } from "./ibf-user-menu";

export interface IbfSidebarProps {
  currentWorkspace: {
    id: string;
    name: string;
    slug: string;
    logo_url?: string;
  };
  projects: Array<{
    id: string;
    name: string;
    identifier: string;
    emoji?: string;
    issue_count: number;
    active_cycle_count: number;
    module_count?: number;
    page_count?: number;
  }>;
  activeProjectId?: string;
  activeSection?: "issues" | "cycles" | "modules" | "pages" | "analytics" | "settings" | "board" | "list";
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  workspaces?: Array<{
    id: string;
    name: string;
    slug: string;
    logo_url?: string;
  }>;
  onSelectWorkspace?: (workspaceId: string) => void;
  onCreateWorkspace?: () => void;
  onCreateProject?: () => void;
  onOpenQuickIssue?: (projectId: string) => void;
  userProfile?: {
    name?: string;
    email?: string;
    username?: string | null;
    avatar_url?: string;
    role?: string;
  } | null;
}

export function IbfSidebar({
  currentWorkspace,
  projects,
  activeProjectId,
  activeSection,
  isCollapsed,
  onToggleCollapse,
  workspaces = [],
  onSelectWorkspace,
  onCreateWorkspace,
  onCreateProject,
  onOpenQuickIssue,
  userProfile,
}: IbfSidebarProps) {
  const pathname = usePathname();
  const isFounder =
    userProfile?.role === "FOUNDER" || userProfile?.role === "SUPER_ADMIN";
  const isReferralAdmin = isReferralAdminEmail(userProfile?.email);

  const isPathActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));

  const navGroups = [
    {
      title: "Workspace",
      items: [
        ...(isFounder
          ? [
              {
                id: "founder",
                label: "Founder Hub",
                href: "/founder",
                icon: Sparkles,
                isActive: isPathActive("/founder"),
                external: false,
              },
            ]
          : []),
        ...(isReferralAdmin
          ? [
              {
                id: "admin-referrals",
                label: "Referral Tracker",
                href: "/admin/referrals",
                icon: Ticket,
                isActive: isPathActive("/admin/referrals"),
                external: false,
              },
            ]
          : []),
        {
          id: "home",
          label: isFounder ? "Workspace" : "Home / Overview",
          href: "/dashboard",
          icon: Home,
          isActive: pathname === "/dashboard",
          external: false,
        },
        {
          id: "problem-statements",
          label: "Problem Bank",
          href: "/problem-statements",
          icon: Lightbulb,
          isActive: isPathActive("/problem-statements"),
          external: false,
        },
        {
          id: "your-issues",
          label: "Your Issues",
          href: "/your-issues",
          icon: Flag,
          isActive: isPathActive("/your-issues"),
          external: false,
        },
        {
          id: "notifications",
          label: "Notifications",
          href: "/notifications",
          icon: Bell,
          isActive: isPathActive("/notifications"),
          external: false,
        },
      ],
    },
    {
      title: "Collaborate",
      items: [
        {
          id: "chat",
          label: "Team Chat",
          href: "/chat",
          icon: MessageSquare,
          isActive: isPathActive("/chat"),
          external: false,
        },
        {
          id: "team",
          label: "Team Rooms",
          href: "/team",
          icon: Users,
          isActive: isPathActive("/team"),
          external: false,
        },
        {
          id: "meetings",
          label: "Meetings",
          href: "/meetings",
          icon: CalendarDays,
          isActive: isPathActive("/meetings"),
          external: false,
        },
        {
          id: "applications",
          label: "Applications",
          href: "/applications",
          icon: FileCheck2,
          isActive: isPathActive("/applications"),
          external: false,
        },
        {
          id: "bookmarks",
          label: "Bookmarks",
          href: "/bookmarks",
          icon: Bookmark,
          isActive: isPathActive("/bookmarks"),
          external: false,
        },
        {
          id: "analytics",
          label: "Analytics",
          href: "/analytics",
          icon: BarChart3,
          isActive: isPathActive("/analytics"),
          external: false,
        },
      ],
    },
    {
      title: "Profile & Directory",
      items: [
        {
          id: "profile",
          label: "My Profile",
          href: "/profile",
          icon: UserCircle2,
          isActive: pathname === "/profile",
          external: false,
        },
        {
          id: "portfolio",
          label: "Portfolio Builder",
          href: "/profile/edit",
          icon: BriefcaseBusiness,
          isActive: isPathActive("/profile/edit"),
          external: false,
        },
        {
          id: "pitch-deck",
          label: "Pitch Deck Builder",
          href: "/pitch-deck",
          icon: Presentation,
          isActive: isPathActive("/pitch-deck"),
          external: false,
        },
        {
          id: "explore-projects",
          label: "Explore Projects",
          href: `${MARKETING_ORIGIN}/projects`,
          icon: Compass,
          isActive: false,
          external: true,
        },
        {
          id: "settings",
          label: "Settings",
          href: "/settings",
          icon: Settings,
          isActive: isPathActive("/settings"),
          external: false,
        },
      ],
    },
  ];

  return (
    <aside
      className={`h-screen bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-200 z-40 select-none flex-shrink-0 ${
        isCollapsed ? "w-16" : "w-[260px]"
      }`}
    >
      {/* 1. TOP SECTION: Workspace Header + Global Views + Project Tree */}
      <div className="flex-1 overflow-y-auto scrollbar-none flex flex-col p-3">
        {/* Workspace Switcher Header & Collapse Button */}
        <div className="flex items-center justify-between gap-1 pb-3 mb-2 border-b border-slate-200">
          <div className="flex-1 min-w-0">
            <IbfWorkspaceSwitcher
              currentWorkspace={currentWorkspace}
              workspaces={workspaces}
              onSelectWorkspace={onSelectWorkspace}
              onCreateWorkspace={onCreateWorkspace}
              isCollapsed={isCollapsed}
            />
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition flex-shrink-0"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        {/* 2. GLOBAL VIEWS */}
        <div className="space-y-0.5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-0.5 pt-2 first:pt-0">
              {!isCollapsed && (
                <p className="px-2 pt-1 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                  {group.title}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const cls = `flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  item.isActive
                    ? "bg-cyan-50 text-cyan-700 font-bold border border-cyan-200 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                } ${isCollapsed ? "justify-center px-1 py-2" : ""}`;
                const inner = (
                  <>
                    <Icon size={15} className={item.isActive ? "text-cyan-600 flex-shrink-0" : "opacity-80 flex-shrink-0"} />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </>
                );
                return item.external ? (
                  <a key={item.id} href={item.href} className={cls} title={item.label}>
                    {inner}
                  </a>
                ) : (
                  <Link key={item.id} href={item.href} className={cls} title={item.label}>
                    {inner}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* 3. PROJECTS TREE */}
        <div className="mt-4 pt-3 border-t border-slate-200 flex-1">
          <IbfProjectTree
            projects={projects}
            activeProjectId={activeProjectId}
            activeSection={activeSection}
            onOpenQuickIssue={onOpenQuickIssue}
            onCreateProject={onCreateProject}
            isCollapsed={isCollapsed}
          />
        </div>
      </div>

      {/* 4. BOTTOM PINNED FOOTER: User Profile Menu */}
      <div className="p-3 border-t border-slate-200 bg-slate-50">
        <IbfUserMenu
          userProfile={userProfile}
          currentWorkspaceId={currentWorkspace?.id}
          isCollapsed={isCollapsed}
        />
      </div>
    </aside>
  );
}
