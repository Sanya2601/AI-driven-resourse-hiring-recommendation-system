import {
  Users,
  Briefcase,
  FileText,
  Brain,
  Shield,
  Activity,
  Bell,
  Search,
  User,
  LogOut,
} from "lucide-react";

import { useState, useEffect } from "react";
import axios from "axios";
import { StatCard } from "@/components/ui/stat-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
} from "recharts";

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  /* ================= STATE ================= */

  const [stats, setStats] = useState({
    totalCandidates: 0,
    totalRecruiters: 0,
    totalJobs: 0,
    totalApplications: 0,
    pendingApplications: 0,
  });

  const [userChart, setUserChart] = useState([]);
  const [applicationChart, setApplicationChart] = useState([]);
  const [aiData, setAiData] = useState<any>(null);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const statsRes = await axios.get(
        "http://localhost:3000/api/admin/stats",
        { headers }
      );

      const chartRes = await axios.get(
        "http://localhost:3000/api/admin/chart-data",
        { headers }
      );

      const aiRes = await axios.get(
        "http://localhost:3000/api/admin/ai-analytics",
        { headers }
      );

      setStats(statsRes.data);
      setUserChart(chartRes.data.userChart);
      setApplicationChart(chartRes.data.applicationChart);
      setAiData(aiRes.data || null);

    } catch (err) {
      console.log(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            System monitoring, AI analytics & platform control
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate("/admin/profile")}
                aria-label="Go to admin profile"
              >
                <User className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Admin Profile</TooltipContent>
          </Tooltip>

          <Button
            variant="outline"
            size="icon"
            onClick={handleLogout}
            className="text-red-500"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* ================= STATS ================= */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats.totalCandidates + stats.totalRecruiters}
          icon={Users}
          description="Candidates & Recruiters"
        />
        <StatCard
          title="Total Jobs"
          value={stats.totalJobs}
          icon={Briefcase}
          description="Live job postings"
        />
        <StatCard
          title="Pending Applications"
          value={stats.pendingApplications}
          icon={FileText}
          description="Awaiting action"
        />
        <StatCard
          title="Total Applications"
          value={stats.totalApplications}
          icon={Brain}
          description="Platform activity"
        />
      </div>

      {/* ================= CHARTS ================= */}
      <div className="grid gap-6 lg:grid-cols-2">

        <Card>
          <CardHeader>
            <CardTitle>User Distribution</CardTitle>
            <CardDescription>Role-based user split</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={userChart} dataKey="value" innerRadius={60} outerRadius={100}>
                  {userChart.map((e, i) => (
                    <Cell key={i} fill={`hsl(var(--chart-${i + 1}))`} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Application Status</CardTitle>
            <CardDescription>Complete hiring pipeline</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={applicationChart} dataKey="value" innerRadius={60} outerRadius={100}>
                  {applicationChart.map((e, i) => (
                    <Cell key={i} fill={`hsl(var(--chart-${i + 1}))`} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      </div>

      {/* ================= AI PERFORMANCE ================= */}
      <Card>
        <CardHeader>
          <CardTitle>AI Recommendation Performance</CardTitle>
          <CardDescription>Live model analytics</CardDescription>
        </CardHeader>
        <CardContent>
          {aiData ? (
            aiData.performance?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={aiData.performance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Line dataKey="accuracy" stroke="hsl(var(--primary))" strokeWidth={2} />
                  <Line dataKey="matches" stroke="hsl(var(--chart-2))" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : aiData.scoreRanges?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={aiData.scoreRanges} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="py-16 text-center text-sm text-muted-foreground">
                No AI analytics data available yet.
              </div>
            )
          ) : (
            <div className="py-16 text-center text-sm text-muted-foreground">
              Loading AI model analytics...
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}