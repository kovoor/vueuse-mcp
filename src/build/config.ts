export const GITHUB_OWNER = 'vueuse';
export const GITHUB_REPO = 'vueuse';
export const GITHUB_BRANCH = 'main';

export const PACKAGES = [
  'core',
  'shared',
  'math',
  'integrations',
  'router',
  'rxjs',
  'firebase',
  'electron',
] as const;

export type PackageName = (typeof PACKAGES)[number];

export const RAW_BASE = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}`;
export const API_BASE = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}`;

export const CONCURRENCY = 10;
