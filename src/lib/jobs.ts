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
  /** Last date someone opened the link and saw the posting live (YYYY-MM-DD). */
  checked?: string;
  /** Set when the posting is gone: the job stays in the file for the record but is not shown. */
  closed?: boolean;
  /** Hide until a reviewer can confirm the original application still works. */
  pendingVerification?: boolean;
}

/** Live jobs: closed postings and paid roles past their expiry date drop off. Featured first. */
export function liveJobs(): Job[] {
  const today = new Date().toISOString().slice(0, 10);
  return (data.jobs as Job[])
    .filter((j) => !j.closed && !j.pendingVerification && (!j.expires || j.expires >= today))
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}
export const jobsChecked = data.checked;
