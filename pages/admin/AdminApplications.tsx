import { useEffect, useState } from "react";
import axios from "axios";
import { FileText, Eye, RefreshCw, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const API = "http://localhost:3000";
const getAdminHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("adminToken")}` });

const statusColor: Record<string, string> = {
  Applied: "bg-blue-100 text-blue-700",
  Shortlisted: "bg-yellow-100 text-yellow-700",
  Interview: "bg-purple-100 text-purple-700",
  Rejected: "bg-red-100 text-red-700",
};

export default function AdminApplications() {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedApp, setSelectedApp] = useState<any>(null);

  const fetchApps = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/admin/applications`, { headers: getAdminHeader() });
      setApps(Array.isArray(res.data) ? res.data : []);
    } catch {
      setApps([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApps(); }, []);

  const filtered = apps.filter(a =>
    a.candidateId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.jobId?.title?.toLowerCase().includes(search.toLowerCase())
  );

  const counts = {
    Applied: apps.filter(a => a.status === "Applied").length,
    Shortlisted: apps.filter(a => a.status === "Shortlisted").length,
    Interview: apps.filter(a => a.status === "Interview").length,
    Rejected: apps.filter(a => a.status === "Rejected").length,
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><FileText className="h-6 w-6" />Applications</h1>
          <p className="text-muted-foreground">All job applications across the platform</p>
        </div>
        <Button variant="outline" onClick={fetchApps}><RefreshCw className="h-4 w-4 mr-2" />Refresh</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(counts).map(([key, val]) => (
          <Card key={key}>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{key}</p>
              <h2 className="text-2xl font-bold">{val}</h2>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by candidate or job..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Applications</CardTitle>
          <CardDescription>Showing {filtered.length} results</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <p className="text-center py-8 text-gray-400">Loading...</p> : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="p-3">Candidate</th>
                  <th className="p-3">Job</th>
                  <th className="p-3">Recruiter</th>
                  <th className="p-3">Match</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Applied On</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(app => (
                  <tr key={app._id} className="border-b hover:bg-muted/40">
                    <td className="p-3">
                      <p className="font-medium">{app.candidateId?.name || "—"}</p>
                      <p className="text-xs text-gray-400">{app.candidateId?.email}</p>
                    </td>
                    <td className="p-3">{app.jobId?.title || "—"}<br /><span className="text-xs text-gray-400">{app.jobId?.company}</span></td>
                    <td className="p-3 text-xs text-gray-500">{app.recruiterId?.name || "—"}</td>
                    <td className="p-3 text-green-600 font-semibold">{app.matchScore || 0}%</td>
                    <td className="p-3">
                      <span className={`text-xs px-2 py-1 rounded font-medium ${statusColor[app.status] || "bg-gray-100"}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-gray-500">
                      {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td className="p-3">
                      <Button size="sm" variant="outline" onClick={() => setSelectedApp(app)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {selectedApp && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-xl w-96 space-y-3 shadow-xl">
            <h2 className="text-lg font-bold">Application Detail</h2>
            <p><span className="font-medium">Candidate:</span> {selectedApp.candidateId?.name}</p>
            <p><span className="font-medium">Email:</span> {selectedApp.candidateId?.email}</p>
            <p><span className="font-medium">Job:</span> {selectedApp.jobId?.title} @ {selectedApp.jobId?.company}</p>
            <p><span className="font-medium">Recruiter:</span> {selectedApp.recruiterId?.name || "—"}</p>
            <p><span className="font-medium">Match Score:</span> {selectedApp.matchScore}%</p>
            <p><span className="font-medium">Status:</span> {selectedApp.status}</p>
            {selectedApp.coverLetter && (
              <p className="text-sm text-gray-500 italic border-l-2 pl-2">"{selectedApp.coverLetter}"</p>
            )}
            <Button className="w-full" onClick={() => setSelectedApp(null)}>Close</Button>
          </div>
        </div>
      )}
    </div>
  );
}
