import data from '../data/jobs.json';

export interface Job {
  id: string;
  role: string;
  company: string;
  location: { en: string; es: string };
  country: string | null;
  technologies: string[];
  workMode: 'remote' | 'hybrid' | 'onsite' | null;
  contract: 'permanent' | 'freelance' | null;
  seniority: string | null;
  salary: { min: number; max?: number; currency: string; period: string } | null;
  posted: string | null;
  url: string;
  source: 'curated' | 'paid';
  featured: boolean;
  expires?: string;
}

/** Live jobs: paid roles drop off after their expiry date. Featured first. */
export function liveJobs(): Job[] {
  const today = new Date().toISOString().slice(0, 10);
  return (data.jobs as Job[])
    .filter((j) => !j.expires || j.expires >= today)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}
export const jobsChecked = data.checked;
