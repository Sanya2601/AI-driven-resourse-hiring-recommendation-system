import {
  Job,
  JobApplication,
  AIMatchResult,
  Notification,
  Interview,
} from "@/types";

/* ===================== JOBS ===================== */

export const mockJobs: Job[] = [
  {
    id: "1",
    title: "Senior React Developer",
    description:
      "We are looking for an experienced React developer to join our frontend team.",
    company_name: "TechCorp Inc.",
    location: "San Francisco, CA",
    salary_range: "$120,000 - $160,000",
    required_skills: ["React", "TypeScript", "Node.js"],
    required_experience: "5+ years",
    status: "open",
    recruiter_id: "2",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Full Stack Engineer",
    description:
      "Join our dynamic team to work on modern web applications.",
    company_name: "StartupXYZ",
    location: "New York, NY",
    salary_range: "$100,000 - $140,000",
    required_skills: ["Python", "Django", "React"],
    required_experience: "3+ years",
    status: "open",
    recruiter_id: "2",
    created_at: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Machine Learning Engineer",
    description:
      "Build intelligent AI systems and deploy ML models at scale.",
    company_name: "AI Solutions Ltd",
    location: "Remote",
    salary_range: "$140,000 - $180,000",
    required_skills: ["Python", "TensorFlow", "AWS"],
    required_experience: "4+ years",
    status: "open",
    recruiter_id: "2",
    created_at: new Date().toISOString(),
  },
];

/* ===================== APPLICATIONS ===================== */

export const mockApplications: JobApplication[] = [
  {
    id: "1",
    job_id: "1",
    candidate_id: "1",
    status: "reviewing",
    match_score: 85,
    applied_at: new Date().toISOString(),
  },
];

/* ===================== AI MATCHES ===================== */

export const mockAIMatches: AIMatchResult[] = [
  {
    id: "1",
    job_id: "1",
    candidate_id: "1",
    match_score: 92,
    ranking: 1,
    recommendation_type: "high_match",
    generated_at: new Date().toISOString(),
  },
];

/* ===================== NOTIFICATIONS ===================== */

export const mockNotifications: Notification[] = [
  {
    id: "1",
    user_id: "1",
    message: "Your application was viewed",
    type: "application",
    read: false,
    created_at: new Date().toISOString(),
  },
];

/* ===================== INTERVIEWS ===================== */

export const mockInterviews: Interview[] = [
  {
    id: "1",
    application_id: "1",
    date: new Date().toISOString(),
    mode: "online",
    location_or_link: "https://meet.google.com/xyz",
    status: "scheduled",
  },
];

/* ===================== SAVED JOBS 🔥 ===================== */

export const mockSavedJobs = [
  {
    id: "s1",
    candidate_id: "1",
    job_id: "1",
    saved_at: new Date().toISOString(),
  },
  {
    id: "s2",
    candidate_id: "1",
    job_id: "3",
    saved_at: new Date().toISOString(),
  },
];
