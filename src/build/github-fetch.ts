import { RAW_BASE, API_BASE, CONCURRENCY, type PackageName } from './config.js';
import pLimit from 'p-limit';

if (!process.env.GITHUB_TOKEN) {
  console.warn('Warning: GITHUB_TOKEN is not set. Requests may be rate-limited.');
}

const limit = pLimit(CONCURRENCY);

async function fetchWithRetry(url: string, retries = 3): Promise<string | null> {
  for (let i = 0; i < retries; i++) {
    try {
      const headers: Record<string, string> = {};
      if (process.env.GITHUB_TOKEN) {
        headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
      }
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
      if (res.status === 404) return null;
      if (!res.ok) {
        if (res.status === 403 || res.status === 429) {
          const wait = Math.pow(2, i) * 1000;
          console.warn(`Rate limited, waiting ${wait}ms...`);
          await new Promise(r => setTimeout(r, wait));
          continue;
        }
        throw new Error(`HTTP ${res.status}: ${url}`);
      }
      return await res.text();
    } catch (err) {
      if (i === retries - 1) {
        console.warn(`Failed to fetch ${url}: ${err}`);
        return null;
      }
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
  return null;
}

export async function discoverComposables(pkg: PackageName): Promise<string[]> {
  const url = `${API_BASE}/contents/packages/${pkg}`;
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
  };
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }

  let res: Response;
  try {
    res = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
  } catch (err) {
    console.warn(`Failed to discover composables in ${pkg}: ${err}`);
    return [];
  }
  if (!res.ok) {
    console.warn(`Failed to list ${pkg}: HTTP ${res.status}`);
    return [];
  }

  let items: Array<{ name: string; type: string }>;
  try {
    items = (await res.json()) as Array<{ name: string; type: string }>;
  } catch (err) {
    console.warn(`Failed to parse JSON for ${pkg}: ${err}`);
    return [];
  }
  return items
    .filter(item => item.type === 'dir' && (item.name.startsWith('use') || item.name.startsWith('on')))
    .map(item => item.name);
}

export async function fetchComposableFiles(
  pkg: PackageName,
  name: string
): Promise<{ markdown: string | null; typescript: string | null }> {
  const [markdown, typescript] = await Promise.all([
    limit(() => fetchWithRetry(`${RAW_BASE}/packages/${pkg}/${name}/index.md`)),
    limit(() => fetchWithRetry(`${RAW_BASE}/packages/${pkg}/${name}/index.ts`)),
  ]);
  return { markdown, typescript };
}
