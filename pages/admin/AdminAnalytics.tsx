import { useEffect, useState } from "react";
import axios from "axios";
import { Brain, RefreshCw, FileText, Users, TrendingUp, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";

const API = "http://localhost:3000";
const getAdminHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("adminToken")}` });

const STATUS_COLORS: Record<string, string> = {
  Applied: "#3b82f6",
  Shortlisted: "#f59e0b",
  Interview: "#8b5cf6",
  Rejected: "#ef4444",
};

const SCORE_COLORS = ["#ef4444", "#f97316", "#f59e0b", "#22c55e", "#10b981"];

export default function AdminAnalytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/admin/ai-analytics`, { headers: getAdminHeader() });
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  if (loading) return <div className="p-6 text-center text-gray-400">Loading analytics...</div>;
  if (!data) return <div className="p-6 text-center text-red-400">Failed to load analytics</div>;

  const filtered = data.matchData.filter((m: any) =>
    m.candidateName.toLowerCase().includes(search.toLowerCase()) ||
    m.jobTitle.toLowerCase().includes(search.toLowerCase())
  );

  // Status distribution for pie
  const statusDist = ["Applied", "Shortlisted", "Interview", "Rejected"].map(s => ({
    name: s,
    value: data.matchData.filter((m: any) => m.status === s).length,
  })).filter(s => s.value > 0);

  return (
    <div className="p-6 space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6 text-purple-600" /> AI Analytics
          </h1>
          <p className="text-muted-foreground text-sm">Resume match scores, skill analysis & hiring pipeline</p>
        </div>
        <Button variant="outline" onClick={fetchAnalytics}><RefreshCw className="h-4 w-4 mr-2" />Refresh</Button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <FileText className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-xs text-muted-foreground">Total Applications</p>
              <p className="text-2xl font-bold">{data.summary.totalApplications}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-xs text-muted-foreground">Avg Match Score</p>
              <p className="text-2xl font-bold">{data.summary.avgMatchScore}%</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle className="h-8 w-8 text-purple-500" />
            <div>
              <p className="text-xs text-muted-foreground">High Match (≥60%)</p>
              <p className="text-2xl font-bold">{data.summary.highMatch}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="h-8 w-8 text-orange-500" />
            <div>
              <p className="text-xs text-muted-foreground">Resume Uploaded</p>
              <p className="text-2xl font-bold">{data.resumeStats.withResume}/{data.resumeStats.total}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CHARTS ROW */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Match Score Distribution */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Match Score Distribution</CardTitle>
            <CardDescription>How well candidates match job requirements</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.scoreRanges}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {data.scoreRanges.map((_: any, i: number) => (
                    <Cell key={i} fill={SCORE_COLORS[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Application Status Pie */}
        <Card>
          <CardHeader>
            <CardTitle>Application Status</CardTitle>
            <CardDescription>Current hiring pipeline</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusDist} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                  {statusDist.map((entry: any) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#94a3b8"} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      </div>

      {/* AVG SCORE BY JOB */}
      {data.avgByJob.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Avg Match Score by Job</CardTitle>
            <CardDescription>Which jobs are getting the best-matched candidates</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.avgByJob} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="job" width={140} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: any) => `${v}%`} />
                <Bar dataKey="avgScore" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* RESUME STATS */}
      <Card>
        <CardHeader>
          <CardTitle>Resume Upload Status</CardTitle>
          <CardDescription>Candidates with/without resume</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
              <div
                className="bg-purple-600 h-4 rounded-full transition-all"
                style={{ width: `${data.resumeStats.total ? (data.resumeStats.withResume / data.resumeStats.total) * 100 : 0}%` }}
              />
            </div>
            <div className="text-sm text-gray-600 whitespace-nowrap">
              {data.resumeStats.withResume} uploaded / {data.resumeStats.withoutResume} pending
            </div>
          </div>
        </CardContent>
      </Card>

      {/* DETAILED TABLE */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Application Match Details</CardTitle>
              <CardDescription>Per-application skill match analysis</CardDescription>
            </div>
            <input
              placeholder="Search candidate or job..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="border rounded px-3 py-1.5 text-sm w-56"
            />
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b text-xs text-gray-500">
                <th className="p-3">Candidate</th>
                <th className="p-3">Job</th>
                <th className="p-3">Resume</th>
                <th className="p-3">Match Score</th>
                <th className="p-3">Matched Skills</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m: any, i: number) => (
                <tr key={i} className="border-b hover:bg-muted/30">
                  <td className="p-3">
                    <p className="font-medium">{m.candidateName}</p>
                    <p className="text-xs text-gray-400">{m.candidateEmail}</p>
                  </td>
                  <td className="p-3">
                    <p>{m.jobTitle}</p>
                    <p className="text-xs text-gray-400">{m.company}</p>
                  </td>
                  <td className="p-3">
                    {m.hasResume
                      ? <span className="text-green-600 text-xs font-medium">✅ Uploaded</span>
                      : <span className="text-red-400 text-xs">❌ Missing</span>}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${m.matchScore >= 60 ? "bg-green-500" : m.matchScore >= 30 ? "bg-yellow-400" : "bg-red-400"}`}
                          style={{ width: `${m.matchScore}%` }}
                        />
                      </div>
                      <span className={`font-semibold text-xs ${m.matchScore >= 60 ? "text-green-600" : m.matchScore >= 30 ? "text-yellow-600" : "text-red-500"}`}>
                        {m.matchScore}%
                      </span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {m.matchedSkills.length > 0
                        ? m.matchedSkills.map((s: string) => (
                          <span key={s} className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-xs">✓ {s}</span>
                        ))
                        : <span className="text-gray-400 text-xs">No match</span>
                      }
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`text-xs px-2 py-1 rounded font-medium`}
                      style={{ background: STATUS_COLORS[m.status] + "20", color: STATUS_COLORS[m.status] }}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-center py-8 text-gray-400">No data found</p>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
