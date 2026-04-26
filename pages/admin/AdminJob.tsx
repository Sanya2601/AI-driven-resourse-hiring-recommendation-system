import { useEffect, useState } from "react";
import axios from "axios";
import { Briefcase, Eye, Trash2, RefreshCw, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const API = "http://localhost:3000";
const getAdminHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("adminToken")}` });

export default function AdminJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewJob, setViewJob] = useState<any>(null);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/admin/jobs`, { headers: getAdminHeader() });
      setJobs(Array.isArray(res.data) ? res.data : []);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  const deleteJob = async (id: string) => {
    if (!confirm("Delete this job?")) return;
    try {
      await axios.delete(`${API}/api/admin/jobs/${id}`, { headers: getAdminHeader() });
      setJobs(prev => prev.filter(j => j._id !== id));
    } catch {
      alert("Delete failed");
    }
  };

  const filtered = jobs.filter(j =>
    j.title?.toLowerCase().includes(search.toLowerCase()) ||
    j.company?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Briefcase className="h-6 w-6" />Job Management
        </h1>
        <Button variant="outline" onClick={fetchJobs}><RefreshCw className="h-4 w-4 mr-2" />Refresh</Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by title or company..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Card>
        <CardHeader><CardTitle>All Jobs ({filtered.length})</CardTitle></CardHeader>
        <CardContent>
          {loading ? <p className="text-center py-8 text-gray-400">Loading...</p> : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b">
                  <th className="p-3">Title</th>
                  <th className="p-3">Company</th>
                  <th className="p-3">Recruiter</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Skills</th>
                  <th className="p-3">Posted</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(job => (
                  <tr key={job._id} className="border-b hover:bg-muted/40">
                    <td className="p-3 font-medium">{job.title}</td>
                    <td className="p-3">{job.company}</td>
                    <td className="p-3 text-xs text-gray-500">{job.recruiterId?.name || "—"}<br />{job.recruiterId?.email}</td>
                    <td className="p-3 text-xs">{job.location || "—"}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {job.requiredSkills?.slice(0, 3).map((s: string) => (
                          <span key={s} className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-xs">{s}</span>
                        ))}
                        {job.requiredSkills?.length > 3 && <span className="text-xs text-gray-400">+{job.requiredSkills.length - 3}</span>}
                      </div>
                    </td>
                    <td className="p-3 text-xs text-gray-500">
                      {job.createdAt ? new Date(job.createdAt).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td className="p-3 flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setViewJob(job)}><Eye className="h-4 w-4" /></Button>
                      <Button size="sm" variant="destructive" onClick={() => deleteJob(job._id)}><Trash2 className="h-4 w-4" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {viewJob && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[420px] space-y-3 shadow-xl">
            <h2 className="text-xl font-bold">{viewJob.title}</h2>
            <p><span className="font-medium">Company:</span> {viewJob.company}</p>
            <p><span className="font-medium">Location:</span> {viewJob.location || "—"}</p>
            <p><span className="font-medium">Salary:</span> {viewJob.salary || "—"}</p>
            <p><span className="font-medium">Experience:</span> {viewJob.experience || "—"}</p>
            <p><span className="font-medium">Recruiter:</span> {viewJob.recruiterId?.name} ({viewJob.recruiterId?.email})</p>
            {viewJob.description && <p className="text-sm text-gray-500">{viewJob.description}</p>}
            {viewJob.requiredSkills?.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {viewJob.requiredSkills.map((s: string) => (
                  <span key={s} className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs">{s}</span>
                ))}
              </div>
            )}
            <Button className="w-full" onClick={() => setViewJob(null)}>Close</Button>
          </div>
        </div>
      )}
    </div>
  );
}
