import data from '../data/jobs.json';

export type Job = (typeof data.jobs)[number] & { expires?: string };

/** Live jobs: paid roles drop off after their expiry date. Featured first. */
export function liveJobs(): Job[] {
  const today = new Date().toISOString().slice(0, 10);
  return (data.jobs as Job[])
    .filter((j) => !j.expires || j.expires >= today)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}
export const jobsChecked = data.checked;
