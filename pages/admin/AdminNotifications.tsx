import { useEffect, useState } from "react";
import axios from "axios";
import { Bell, RefreshCw, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const API = "http://localhost:3000";
const getAdminHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("adminToken")}` });

const typeIcon = {
  application: "📄",
  shortlisted: "⭐",
  interview: "📅",
  rejected: "❌",
  job_match: "🤖",
  default: "🔔",
};

export default function AdminNotifications() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/admin/notifications`, { headers: getAdminHeader() });
      setNotes(Array.isArray(res.data) ? res.data : []);
    } catch {
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotes(); }, []);

  const getNoteId = (note) => note._id ?? note.id;

  const handleDelete = async (id) => {
    const previousNotes = notes;
    setNotes(prev => prev.filter(n => getNoteId(n) !== id));

    try {
      await axios.delete(`${API}/api/admin/notifications/${id}`, { headers: getAdminHeader() });
      await fetchNotes();
    } catch (err) {
      if (err?.response?.status === 404) {
        try {
          await axios.delete(`${API}/api/admin/notifications`, {
            headers: getAdminHeader(),
            data: { id },
          });
          await fetchNotes();
          return;
        } catch (innerErr) {
          console.error("Fallback delete also failed", innerErr);
        }
      }

      setNotes(previousNotes);
      console.error("Failed to delete notification", err);
    }
  };

  return (
    <div className="p-6 space-y-4">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="h-6 w-6" /> Platform Notifications
          </h1>
          <p className="text-muted-foreground text-sm">All activity across the platform</p>
        </div>
        <Button variant="outline" onClick={fetchNotes}>
          <RefreshCw className="h-4 w-4 mr-2" />Refresh
        </Button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {["application","interview","shortlisted","rejected"].map(type => (
          <Card key={type}>
            <CardContent className="p-3">
              <p className="text-xs text-muted-foreground capitalize">{type}</p>
              <p className="text-xl font-bold">{notes.filter(n => n.type === type).length}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* BODY */}
      {loading ? (
        <p className="text-center py-10 text-gray-400">Loading...</p>
      ) : notes.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Bell className="h-12 w-12 mx-auto text-gray-300 mb-3" />
          <p>No notifications yet</p>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All Notifications ({notes.length})</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="space-y-2">
              {notes.map(note => (
                <div
                  key={getNoteId(note)}
                  className="group flex items-start gap-3 p-3 rounded-lg border bg-white"
                >
                  {/* ICON */}
                  <span className="text-lg">{typeIcon[note.type] || typeIcon.default}</span>

                  {/* TEXT */}
                  <div className="flex-1">
                    <p className="text-sm">{note.message}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(note.createdAt ?? note.created_at).toLocaleString("en-IN")}
                    </p>
                  </div>

                  {/* STATUS */}
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    note.read
                      ? "bg-gray-100 text-gray-400"
                      : "bg-purple-100 text-purple-600"
                  }`}>
                    {note.read ? "read" : "unread"}
                  </span>

                  {/* 🔥 DELETE ICON */}
                  <Trash2
                    onClick={() => handleDelete(getNoteId(note))}
                    className="opacity-0 group-hover:opacity-100 text-red-500 cursor-pointer ml-2"
                    size={18}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}