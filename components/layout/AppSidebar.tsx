import { 
  LayoutDashboard, 
  User, 
  Briefcase, 
  BookmarkIcon, 
  FileText, 
  Calendar,
  Users,
  BarChart3,
  Bell,
  LogOut,
  Brain,
  Shield,
  Building // 🔥 ADD THIS (FIX)
} from "lucide-react";

import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

// ================= CANDIDATE =================
const candidateItems = [
  { title: "Dashboard", url: "/candidate", icon: LayoutDashboard },
  { title: "My Profile", url: "/candidate/profile", icon: User },
  { title: "Browse Jobs", url: "/candidate/jobs", icon: Briefcase },
  { title: "Saved Jobs", url: "/candidate/saved-jobs", icon: BookmarkIcon },
  { title: "Application Status", url: "/candidate/applications", icon: FileText },
  { title: "Interviews", url: "/candidate/interviews", icon: Calendar },
];

// ================= RECRUITER =================
const recruiterItems = [
  { title: "Dashboard", url: "/recruiter", icon: LayoutDashboard },
  { title: "Company Profile", url: "/recruiter/profile", icon: User },
  { title: "My Job Posts", url: "/recruiter/my-jobs", icon: Briefcase },
  { title: "Applications", url: "/recruiter/applications", icon: FileText },
  { title: "AI Matches", url: "/recruiter/ai-matches", icon: Brain },
  { title: "Interviews", url: "/recruiter/interviews", icon: Calendar }
];

// ================= ADMIN =================
const adminItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "User Management", url: "/admin/users", icon: Users },
  { title: "Applications", url: "/admin/applications", icon: FileText },
  { title: "AI Analytics", url: "/admin/analytics", icon: BarChart3 },
  { title: "Admin Jobs", url: "/admin/jobs", icon: Briefcase },
  { title: "Interview Logs", url: "/admin/logs", icon: Shield },

  // 🔥 NEW ADDED (COMPANIES)
  { title: "Companies", url: "/admin/companies", icon: Building },
];

export function AppSidebar() {
  const { user, logout } = useAuth();
  const { state } = useSidebar();
  const location = useLocation();
  const collapsed = state === "collapsed";

  const items =
    user?.role === "admin"
      ? adminItems
      : user?.role === "recruiter"
      ? recruiterItems
      : candidateItems;

  const roleLabel =
    user?.role === "admin"
      ? "Admin Panel"
      : user?.role === "recruiter"
      ? "Recruiter Portal"
      : "Candidate Portal";

  const isActiveRoute = (url: string) => {
    return location.pathname.startsWith(url);
  };

  return (
    <Sidebar collapsible="icon">
      
      {/* HEADER */}
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Brain className="h-5 w-5 text-white" />
          </div>

          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold">HireAI</span>
              <span className="text-xs text-muted-foreground">{roleLabel}</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      {/* CONTENT */}
      <SidebarContent>

        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActiveRoute(item.url)}>
                    <NavLink to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* SYSTEM */}
        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>

              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location.pathname.includes("/notifications")}
                >
                  <NavLink to={`/${user?.role}/notifications`}>
                    <Bell className="h-4 w-4" />
                    <span>Notifications</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>

            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="border-t border-sidebar-border p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={logout}
              className="text-red-500 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

    </Sidebar>
  );
}