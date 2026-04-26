import { useEffect, useState } from "react";
import axios from "axios";
import { Clock, CheckCircle, XCircle, CalendarCheck, RefreshCw } from "lucide-react";

const API = "http://localhost:3000";

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  Applied: {
    label: "Under Review",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
    icon: Clock,
  },
  Shortlisted: {
    label: "Shortlisted",
    color: "text-yellow-700",
    bg: "bg-yellow-50 border-yellow-200",
    icon: CheckCircle,
  },
  Interview: {
    label: "Interview Scheduled",
    color: "text-purple-700",
    bg: "bg-purple-50 border-purple-200",
    icon: CalendarCheck,
  },
  Rejected: {
    label: "Not Selected",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
    icon: XCircle,
  },
};

const steps = ["Applied", "Shortlisted", "Interview", "Selected"];

function StatusStepper({ status }: { status: string }) {
  const currentIndex =
    status === "Rejected"
      ? -1
      : steps.indexOf(status === "Applied" ? "Applied" : status);

  return (
    <div className="flex items-center gap-1 mt-3">
      {steps.map((step, i) => {
        const isRejected = status === "Rejected";
        const isDone = !isRejected && i <= currentIndex;
        const isCurrent = !isRejected && i === currentIndex;

        return (
          <div key={step} className="flex items-center gap-1 flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
                  ${isRejected ? "border-gray-200 bg-gray-100 text-gray-400"
                    : isDone
                    ? isCurrent
                      ? "border-purple-600 bg-purple-600 text-white"
                      : "border-green-500 bg-green-500 text-white"
                    : "border-gray-200 bg-white text-gray-400"
                  }`}
              >
                {isDone && !isCurrent ? "✓" : i + 1}
              </div>
              <span className={`text-xs mt-1 text-center leading-tight
                ${isRejected ? "text-gray-400"
                  : isDone ? isCurrent ? "text-purple-600 font-semibold" : "text-green-600"
                  : "text-gray-400"}`}
              >
                {step}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-0.5 flex-1 mb-4 rounded
                ${!isRejected && i < currentIndex ? "bg-green-400" : "bg-gray-200"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ApplicationStatus() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const getAuthHeader = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/applications/my`, {
        headers: getAuthHeader(),
      });
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  if (loading)
    return <div className="p-6 text-center text-gray-500">Loading your applications...</div>;

  return (
    <div className="p-6 space-y-4">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Application Status</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Track the status of all your job applications
          </p>
        </div>
        <button
          onClick={fetchApplications}
          className="flex items-center gap-2 px-3 py-2 text-sm border rounded hover:bg-gray-50"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* SUMMARY BADGES */}
      {applications.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(statusConfig).map(([key, cfg]) => {
            const count = applications.filter((a) => a.status === key).length;
            const Icon = cfg.icon;
            return (
              <div key={key} className={`border rounded-lg p-3 flex items-center gap-3 ${cfg.bg}`}>
                <Icon size={18} className={cfg.color} />
                <div>
                  <p className={`text-sm font-semibold ${cfg.color}`}>{count}</p>
                  <p className="text-xs text-gray-500">{cfg.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* APPLICATIONS LIST */}
      {applications.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">No applications yet</p>
          <p className="text-sm mt-1">
            Go to <a href="/candidate/jobs" className="text-purple-600 underline">Browse Jobs</a> and apply to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const cfg = statusConfig[app.status] || statusConfig["Applied"];
            const Icon = cfg.icon;
            const appliedDate = app.appliedAt
              ? new Date(app.appliedAt).toLocaleDateString("en-IN", {
                  day: "numeric", month: "short", year: "numeric",
                })
              : "—";

            return (
              <div
                key={app._id}
                className={`border rounded-xl p-4 space-y-2 ${cfg.bg}`}
              >
                {/* TOP ROW */}
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-semibold text-base">
                      {app.jobId?.title || "Job"}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {app.jobId?.company || ""}{app.jobId?.location ? ` • ${app.jobId.location}` : ""}
                    </p>
                  </div>
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.color}`}>
                    <Icon size={13} />
                    {cfg.label}
                  </div>
                </div>

                {/* MATCH SCORE + DATE */}
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  {app.matchScore !== undefined && (
                    <span className="text-green-600 font-medium">
                      {app.matchScore}% Match
                    </span>
                  )}
                  <span>Applied: {appliedDate}</span>
                </div>

                {/* STEPPER */}
                {app.status !== "Rejected" ? (
                  <StatusStepper status={app.status} />
                ) : (
                  <div className="mt-2 text-sm text-red-500 font-medium">
                    ❌ Your application was not selected for this position.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
