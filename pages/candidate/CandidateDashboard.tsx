import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Zap } from "lucide-react";

const API = "http://localhost:3000";

// ================= SKILL MATCHING FUNCTION =================
const calculateSkillMatch = (jobSkills: string[], userSkills: string[]): { score: number; matchedSkills: string[] } => {
  if (!jobSkills?.length || !userSkills?.length) return { score: 0, matchedSkills: [] };
  
  // Normalize user skills - split and lowercase
  const normalizedUserSkills = userSkills
    .flatMap((s: string) => s.split(/[\s,]+/))
    .map(s => s.toLowerCase().trim())
    .filter(Boolean);
  
  const matchedSkills: string[] = [];
  
  // Match job skills against normalized user skills
  jobSkills.forEach((skill: string) => {
    const skillLower = skill.toLowerCase().trim();
    if (normalizedUserSkills.some(userSkill => userSkill === skillLower || userSkill.includes(skillLower) || skillLower.includes(userSkill))) {
      matchedSkills.push(skill);
    }
  });
  
  const score = jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 0;
  return { score, matchedSkills };
};

export default function CandidateDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);
  const [stats, setStats] = useState({ applied: 0, saved: 0, interviews: 0 });

  const profileScore = Math.min(100, (user?.skills?.length || 0) * 20);
  const token = localStorage.getItem("token");
  const authHeader = { Authorization: `Bearer ${token}` };

  // ================= FETCH RECOMMENDED JOBS =================
  useEffect(() => {
    if (!user?.skills?.length) return;

    // fetch all jobs and match by skills on frontend
    axios
      .get(`${API}/api/jobs/all`)
      .then((res) => {
        const allJobs: any[] = res.data.jobs || [];

        const matched = allJobs
          .map((job) => {
            const { score, matchedSkills } = calculateSkillMatch(job.requiredSkills || [], user.skills || []);
            return { ...job, matchScore: score, matchedSkills };
          })
          .filter((job) => job.matchScore > 0)
          .sort((a, b) => b.matchScore - a.matchScore)
          .slice(0, 5);

        setRecommendedJobs(matched);
      })
      .catch(() => {});
  }, [user]);

  // ================= FETCH STATS =================
  useEffect(() => {
    if (!token) return;

    Promise.allSettled([
      axios.get(`${API}/api/applications/my`, { headers: authHeader }),
      axios.get(`${API}/api/saved-jobs`, { headers: authHeader }),
    ]).then(([appsRes, savedRes]) => {
      setStats({
        applied: appsRes.status === "fulfilled" ? appsRes.value.data.length : 0,
        saved: savedRes.status === "fulfilled" ? savedRes.value.data.length : 0,
        interviews: 0,
      });
    });
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen space-y-6">

      {/* HEADER */}
      <div className="bg-white rounded-xl shadow p-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <img
            src={
              user?.profileImage
                ? `${API}/uploads/${user.profileImage}`
                : `https://ui-avatars.com/api/?name=${user?.name}`
            }
            className="w-16 h-16 rounded-full border"
          />
          <div>
            <h2 className="text-lg font-semibold">{user?.name}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/candidate/profile")}
          className="bg-purple-600 text-white px-4 py-2 rounded"
        >
          Edit Profile
        </button>
      </div>

      {/* PROFILE SCORE */}
      <div className="bg-white rounded-xl shadow p-4">
        <div className="flex justify-between mb-2">
          <p className="font-semibold">Profile Strength</p>
          <p className="text-sm">{profileScore}%</p>
        </div>
        <div className="w-full bg-gray-200 h-3 rounded-full">
          <div className="bg-green-500 h-3 rounded-full" style={{ width: `${profileScore}%` }} />
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-gray-500 text-sm">Applied Jobs</p>
          <p className="text-2xl font-bold">{stats.applied}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-gray-500 text-sm">Saved Jobs</p>
          <p className="text-2xl font-bold">{stats.saved}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-gray-500 text-sm">Interviews</p>
          <p className="text-2xl font-bold">{stats.interviews}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-gray-500 text-sm">AI Match Score</p>
          <p className="text-2xl font-bold text-purple-600">{profileScore}%</p>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid md:grid-cols-3 gap-6">

        {/* LEFT - AI RECOMMENDED JOBS */}
        <div className="md:col-span-2 bg-white rounded-xl shadow p-4">
          <h3 className="font-semibold text-lg mb-1">AI Recommended Jobs</h3>
          <p className="text-gray-500 text-sm mb-4">Jobs matched based on your skills</p>

          {!user?.skills?.length ? (
            <p className="text-gray-400 text-sm">
              Add skills to your profile to get AI recommendations.
            </p>
          ) : recommendedJobs.length === 0 ? (
            <p className="text-gray-400 text-sm">No matching jobs found right now.</p>
          ) : (
            recommendedJobs.map((job) => (
              <div key={job._id} className="border p-4 rounded-lg mb-3 hover:shadow-md transition">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold">{job.title}</h4>
                  <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded text-sm font-semibold">
                    <Zap size={14} /> {job.matchScore}%
                  </div>
                </div>
                <p className="text-sm text-gray-500 mb-2">
                  {job.company_name || job.company} • {job.location}
                </p>
                
                {/* MATCHED SKILLS */}
                {job.matchedSkills && job.matchedSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {job.matchedSkills.map((skill: string) => (
                      <span key={skill} className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-semibold">
                        ✓ {skill}
                      </span>
                    ))}
                  </div>
                )}
                
                <div className="flex justify-end mt-2">
                  <button
                    onClick={() => navigate("/candidate/jobs")}
                    className="text-purple-600 text-sm hover:underline font-medium"
                  >
                    Apply →
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* RIGHT - SKILLS */}
        <div className="bg-white rounded-xl shadow p-4">
          <h3 className="font-semibold mb-3">Your Skills</h3>
          {user?.skills?.length ? (
            <div className="flex flex-wrap gap-2">
              {user.skills.map((skill: string) => (
                <span key={skill} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No skills added yet</p>
          )}
        </div>

      </div>
    </div>
  );
}
