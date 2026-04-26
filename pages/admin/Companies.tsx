import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:3000";

export default function Companies() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const getAuthHeader = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const fetchCompanies = async () => {
    const res = await axios.get(`${API}/admin/companies`, {
      headers: getAuthHeader(),
    });
    setCompanies(res.data);
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      setLoadingId(id);

      await axios.put(
        `${API}/admin/company/${id}/status`,
        { status },
        { headers: getAuthHeader() }
      );

      fetchCompanies();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen space-y-4">

      <h1 className="text-2xl font-bold">🏢 Manage Companies</h1>

      {companies.length === 0 ? (
        <p className="text-gray-400">No companies found</p>
      ) : (
        companies.map((c) => (
          <div
            key={c._id}
            className="bg-white p-4 rounded-xl shadow flex justify-between items-center"
          >

            <div>
              {/* COMPANY + VERIFIED BADGE */}
              <p className="font-semibold text-lg flex items-center gap-2">
                {c.name}

                {c.status === "approved" && (
                  <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
                    ✔ Verified
                  </span>
                )}
              </p>

              <p className="text-sm text-gray-500">
                👤 {c.recruiterId?.name}
              </p>

              <p className="text-sm text-gray-400">
                📧 {c.recruiterId?.email}
              </p>

              <p className="text-xs mt-1">
                Status:
                <span className={`ml-2 font-semibold ${
                  c.status === "approved"
                    ? "text-green-600"
                    : c.status === "rejected"
                    ? "text-red-600"
                    : "text-yellow-600"
                }`}>
                  {c.status}
                </span>
              </p>
            </div>

            <div className="flex gap-2">

              <button
                disabled={loadingId === c._id}
                onClick={() => updateStatus(c._id, "approved")}
                className="px-3 py-1 bg-green-500 text-white rounded"
              >
                {loadingId === c._id ? "..." : "Approve"}
              </button>

              <button
                disabled={loadingId === c._id}
                onClick={() => updateStatus(c._id, "rejected")}
                className="px-3 py-1 bg-red-500 text-white rounded"
              >
                Reject
              </button>

            </div>

          </div>
        ))
      )}

    </div>
  );
}