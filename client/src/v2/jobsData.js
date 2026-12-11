// Open positions as listed on dsklegal.com/our-career (checked 2026-12-11). Used until jobs are published from the admin (Careers → Jobs).
const J = (jobId, title, practice, experience, office) => ({
  slug: `${jobId}-${title}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, ''),
  jobId, title, practice, department: 'Legal', office, type: 'Full-time', experience,
  summary: '', responsibilities: [], requirements: [],
});

export const JOBS = [
  J('00013', 'Senior Associate/Principal Associate', 'Dispute Resolution – Commercial Litigation & Arbitration', '5 To 8+', 'Mumbai'),
  J('00032', 'Senior Associate', 'General Corporate (Advisory & Transactional)', '3+', 'Bengaluru'),
  J('00036', 'Senior Associate/Principal Associate', 'Corporate', '6+', 'Chennai'),
  J('00040', 'Associate / Senior Associate', 'Dispute Resolution', '2 to 3+', 'Mumbai'),
  J('00041', 'Senior Associate / Principal Associate', 'Capital Markets', '4+', 'Mumbai'),
  J('00042', 'Associate/Senior Associate', 'Banking and Finance', '3+', 'Mumbai'),
  J('00043', 'Associate', 'Technology and Data Privacy', '3 to 5+', 'Delhi'),
  J('00044', 'Associate', 'Project & Infrastructure', '3 to 6+', 'Mumbai'),
];
