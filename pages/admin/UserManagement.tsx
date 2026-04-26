import { useEffect, useState } from "react";
import axios from "axios";
import { Search, Filter, MoreVertical, Mail, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const API = "http://localhost:3000";

const getAdminHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
});

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/admin/users`, { headers: getAdminHeader() });
      setUsers(res.data);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const deleteUser = async (id: string) => {
    if (!confirm("Delete this user?")) return;
    try {
      await axios.delete(`${API}/api/admin/users/${id}`, { headers: getAdminHeader() });
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch {
      alert("Delete failed");
    }
  };

  const filteredUsers = users.filter(u => {
    const matchSearch = u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-muted-foreground">All registered candidates and recruiters</p>
        </div>
        <Button variant="outline" onClick={fetchUsers}><RefreshCw className="h-4 w-4 mr-2" />Refresh</Button>
      </div>

      <Card>
        <CardContent className="p-4 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search users..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9" />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Role" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="candidate">Candidates</SelectItem>
              <SelectItem value="recruiter">Recruiters</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>Showing {filteredUsers.length} users</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <p className="text-center py-8 text-gray-400">Loading...</p> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Skills</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map(user => (
                  <TableRow key={user._id}>
                    <TableCell>
                      <div className="flex gap-3 items-center">
                        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center font-medium text-primary text-sm">
                          {user.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant={user.role === "recruiter" ? "default" : "secondary"}>{user.role}</Badge></TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {user.skills?.slice(0, 3).map((s: string) => (
                          <span key={s} className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-xs">{s}</span>
                        ))}
                        {user.skills?.length > 3 && <span className="text-xs text-gray-400">+{user.skills.length - 3}</span>}
                        {!user.skills?.length && <span className="text-xs text-gray-400">—</span>}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN") : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedUser(user)}>View Profile</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.open(`mailto:${user.email}`)}>
                            <Mail className="h-4 w-4 mr-2" />Send Email
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => deleteUser(user._id)}>Delete User</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-xl w-96 space-y-3 shadow-xl">
            <h2 className="text-xl font-bold">{selectedUser.name}</h2>
            <p className="text-sm text-gray-500">{selectedUser.email}</p>
            <p><span className="font-medium">Role:</span> {selectedUser.role}</p>
            <p><span className="font-medium">Resume:</span>{" "}
              {selectedUser.resumeUrl
                ? <a href={selectedUser.resumeUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline text-sm">View</a>
                : "Not uploaded"}
            </p>
            {selectedUser.skills?.length > 0 && (
              <div>
                <p className="font-medium mb-1">Skills:</p>
                <div className="flex flex-wrap gap-1">
                  {selectedUser.skills.map((s: string) => (
                    <span key={s} className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs">{s}</span>
                  ))}
                </div>
              </div>
            )}
            <Button className="w-full" onClick={() => setSelectedUser(null)}>Close</Button>
          </div>
        </div>
      )}
    </div>
  );
}
