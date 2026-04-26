import { ReactNode, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Bell } from "lucide-react";
import axios from "axios";

const API = "http://localhost:3000";

const getAuthHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

interface Props {
  children: ReactNode;
  requiredRole?: string;
}

export function DashboardLayout({ children, requiredRole }: Props) {
  const { user, isLoading } = useAuth();
  const [count, setCount] = useState(0);

  // 🔔 Fetch notification count
  const fetchCount = async () => {
    try {
      const res = await axios.get(`${API}/api/notifications/my`, {
        headers: getAuthHeader(),
      });
      const unread = res.data.filter((n: any) => !n.read).length;
      setCount(unread);
    } catch {
      setCount(0);
    }
  };

  useEffect(() => {
    fetchCount();
    const interval = setInterval(fetchCount, 5000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) return <div>Loading...</div>;

  if (!user) return <Navigate to="/auth" replace />;

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />

        <SidebarInset className="flex flex-col">

          {/* HEADER */}
          <header className="flex h-14 items-center justify-between border-b px-4">

            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <span>Welcome, {user.name}</span>
            </div>

            {/* 🔔 NOTIFICATION BELL */}
            <div
              className="relative cursor-pointer"
              onClick={() => window.location.href = "/notifications"}
            >
              <Bell className="h-5 w-5" />

              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1.5 rounded-full">
                  {count}
                </span>
              )}
            </div>

          </header>

          <main className="flex-1 p-6">{children}</main>

        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}