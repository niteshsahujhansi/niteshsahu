export interface PersonalInfo {
  name: string;
  role: string;
  summary: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  availability: string;
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface TechnicalSkillGroup {
  label: string;
  skills: string[];
}

export interface TechnicalDomain {
  id: string;
  title: string;
  iconName?: string;
  groups: TechnicalSkillGroup[];
}

export interface ExperienceHighlight {
  hook: string;
  detail: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  highlights: ExperienceHighlight[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
  youtubeUrl?: string;
  linkedinUrl?: string;
  featured: boolean;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score?: string;
}

export interface CertificateItem {
  title: string;
  issuer: string;
  period: string;
}

export interface PrinciplePillar {
  title: string;
  iconName: string;
  principles: string[];
}

export interface OpenSourceItem {
  repo: string;
  repoUrl: string;
  prNumber: number;
  prTitle: string;
  prUrl: string;
  issueUrl?: string;
  description: string;
  tags: string[];
  endorsement?: {
    quote: string;
    author: string;
    role: string;
  };
}

export interface OpenSourceData {
  contributionsCount: string;
  contributionsYear: string;
  repositoriesUrl: string;
  featuredContributions: OpenSourceItem[];
}

export interface HackathonStat {
  label: string;
  value: string;
  detail: string;
}

export interface HackathonItem {
  event: string;
  organizer: string;
  partners: string;
  date: string;
  rank: string;
  score: string;
  projectTitle: string;
  projectSubtitle: string;
  description?: string;
  featurePoints?: string[];
  buildDuration: string;
  keyStats: HackathonStat[];
  tags?: string[];
  liveUrl: string;
  githubUrl: string;
  apiUrl?: string;
  certificateUrl?: string;
}

export interface TechnicalAssignment {
  id: string;
  title: string;
  subtitle: string;
  description?: string;
  tags: string[];
  githubUrl: string;
  youtubeUrl?: string;
  linkedinUrl?: string;
  kaggleUrl?: string;
}

export interface PortfolioData {
  personal: PersonalInfo;
  skillCategories: SkillCategory[];
  technicalMatrix?: TechnicalDomain[];
  experiences: ExperienceItem[];
  principles: PrinciplePillar[];
  projects: ProjectItem[];
  technicalAssignments: TechnicalAssignment[];
  hackathons: HackathonItem[];
  openSource: OpenSourceData;
  education: EducationItem[];
  certificates: CertificateItem[];
}
