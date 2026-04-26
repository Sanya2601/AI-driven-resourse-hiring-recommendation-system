import { useEffect, useState } from "react";
import axios from "axios";
import { Shield, RefreshCw, Calendar, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const API = "http://localhost:3000";
const getAdminHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("adminToken")}` });

const statusColor: Record<string, string> = {
  Scheduled: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function AdminLogs() {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInterviews = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/admin/interviews`, { headers: getAdminHeader() });
      setInterviews(Array.isArray(res.data) ? res.data : []);
    } catch {
      setInterviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInterviews(); }, []);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />Interview Logs
          </h1>
          <p className="text-muted-foreground">All scheduled interviews across the platform</p>
        </div>
        <Button variant="outline" onClick={fetchInterviews}><RefreshCw className="h-4 w-4 mr-2" />Refresh</Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {["Scheduled", "Completed", "Cancelled"].map(s => (
          <Card key={s}>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{s}</p>
              <h2 className="text-2xl font-bold">{interviews.filter(i => i.status === s).length}</h2>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>All Interviews ({interviews.length})</CardTitle></CardHeader>
        <CardContent>
          {loading ? <p className="text-center py-8 text-gray-400">Loading...</p> :
            interviews.length === 0 ? <p className="text-center py-8 text-gray-400">No interviews yet</p> : (
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b">
                    <th className="p-3">Candidate</th>
                    <th className="p-3">Job</th>
                    <th className="p-3">Recruiter</th>
                    <th className="p-3">Date & Time</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.map(iv => (
                    <tr key={iv._id} className="border-b hover:bg-muted/40">
                      <td className="p-3">
                        <p className="font-medium">{iv.candidateId?.name || "—"}</p>
                        <p className="text-xs text-gray-400">{iv.candidateId?.email}</p>
                      </td>
                      <td className="p-3">{iv.jobId?.title || "—"}<br /><span className="text-xs text-gray-400">{iv.jobId?.company}</span></td>
                      <td className="p-3 text-xs text-gray-500">{iv.recruiterId?.name || "—"}</td>
                      <td className="p-3">
                        <span className="flex items-center gap-1 text-xs"><Calendar size={12} />{iv.date}</span>
                        <span className="flex items-center gap-1 text-xs mt-0.5"><Clock size={12} />{iv.time}</span>
                      </td>
                      <td className="p-3 text-xs">{iv.type}</td>
                      <td className="p-3">
                        <span className={`text-xs px-2 py-1 rounded font-medium ${statusColor[iv.status] || "bg-gray-100"}`}>
                          {iv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
