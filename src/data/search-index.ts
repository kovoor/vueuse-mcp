import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ComposableData, SearchResult, SuggestionResult } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

let composables: ComposableData[] | null = null;

export function loadComposables(): ComposableData[] {
  if (composables) return composables;
  const dataPath = resolve(__dirname, 'composables.json');
  try {
    const raw = readFileSync(dataPath, 'utf-8');
    composables = JSON.parse(raw) as ComposableData[];
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Failed to load composables data from ${dataPath}: ${message}. ` +
      'Run "npm run scrape && npm run build" to generate the data file.'
    );
  }
  return composables;
}

export function searchComposables(
  query: string,
  options: { category?: string; package?: string; limit?: number } = {}
): SearchResult[] {
  const data = loadComposables();
  const q = query.toLowerCase();
  const limit = options.limit ?? 10;
  const results: SearchResult[] = [];

  for (const c of data) {
    if (options.category && c.category.toLowerCase() !== options.category.toLowerCase()) continue;
    if (options.package && c.package.toLowerCase() !== options.package.toLowerCase()) continue;

    let score = 0;
    let matchType = '';

    const nameLower = c.name.toLowerCase();

    // Exact name match
    if (nameLower === q || nameLower === `use${q}`) {
      score = 100;
      matchType = 'exact name';
    }
    // Name starts with query
    else if (nameLower.startsWith(q) || nameLower.startsWith(`use${q}`)) {
      score = 90;
      matchType = 'name prefix';
    }
    // Alias match
    else if (c.alias.some(a => a.toLowerCase() === q || (q.length >= 3 && a.toLowerCase().includes(q)))) {
      score = 85;
      matchType = 'alias';
    }
    // Name contains query
    else if (nameLower.includes(q)) {
      score = 80;
      matchType = 'name substring';
    }
    // Keyword in name (e.g. "mouse" matches "useMouse")
    else if (extractKeywords(c.name).some(kw => kw.includes(q) || q.includes(kw))) {
      score = 60;
      matchType = 'keyword';
    }
    // Description match
    else if (c.description.toLowerCase().includes(q)) {
      score = 40;
      matchType = 'description';
    }
    // Category match
    else if (c.category.toLowerCase().includes(q)) {
      score = 30;
      matchType = 'category';
    }

    if (score > 0) {
      results.push({ composable: c, score, matchType });
    }
  }

  return results
    .sort((a, b) => b.score - a.score || a.composable.name.localeCompare(b.composable.name))
    .slice(0, limit);
}

export function getComposable(name: string): ComposableData | undefined {
  const data = loadComposables();
  return data.find(c => c.name.toLowerCase() === name.toLowerCase());
}

const USE_CASE_MAP: Record<string, string[]> = {
  'persist data in browser': ['useLocalStorage', 'useSessionStorage', 'useStorage'],
  'store data locally': ['useLocalStorage', 'useSessionStorage', 'useStorage'],
  'track mouse position': ['useMouse', 'useMouseInElement', 'useMousePressed'],
  'detect mouse movement': ['useMouse', 'useMouseInElement'],
  'handle click outside': ['onClickOutside'],
  'detect click outside element': ['onClickOutside'],
  'fetch data from api': ['useFetch', 'useAsyncState'],
  'make http request': ['useFetch', 'useAsyncState'],
  'debounce input': ['useDebounceFn', 'useDebounce', 'watchDebounced'],
  'throttle function': ['useThrottleFn', 'useThrottle', 'watchThrottled'],
  'toggle boolean': ['useToggle'],
  'dark mode': ['useDark', 'usePreferredDark', 'useColorMode'],
  'theme switching': ['useDark', 'useColorMode', 'usePreferredDark'],
  'copy to clipboard': ['useClipboard'],
  'clipboard access': ['useClipboard'],
  'fullscreen mode': ['useFullscreen'],
  'detect screen size': ['useWindowSize', 'useBreakpoints', 'useMediaQuery'],
  'responsive design': ['useBreakpoints', 'useMediaQuery', 'useWindowSize'],
  'keyboard shortcuts': ['useMagicKeys', 'useKeyModifier', 'onKeyStroke'],
  'handle keyboard input': ['useMagicKeys', 'useKeyModifier', 'onKeyStroke'],
  'drag and drop': ['useDraggable', 'useDropZone'],
  'scroll position': ['useScroll', 'useScrollLock', 'useInfiniteScroll'],
  'infinite scroll': ['useInfiniteScroll', 'useScroll'],
  'intersection observer': ['useIntersectionObserver', 'useElementVisibility'],
  'element visibility': ['useElementVisibility', 'useIntersectionObserver'],
  'form handling': ['useVModel', 'useVModels'],
  'v-model binding': ['useVModel', 'useVModels'],
  'websocket connection': ['useWebSocket'],
  'real-time data': ['useWebSocket', 'useEventSource'],
  'event listener': ['useEventListener'],
  'page title': ['useTitle'],
  'document head': ['useTitle'],
  'color picker': ['useEyeDropper'],
  'image lazy loading': ['useIntersectionObserver', 'useImage'],
  'device orientation': ['useDeviceOrientation', 'useDeviceMotion'],
  'battery status': ['useBattery'],
  'network status': ['useNetwork', 'useOnline'],
  'geolocation': ['useGeolocation'],
  'idle detection': ['useIdle'],
  'permission query': ['usePermission'],
  'media query': ['useMediaQuery', 'usePreferredColorScheme', 'usePreferredLanguages'],
  'async state management': ['useAsyncState', 'useFetch'],
  'countdown timer': ['useInterval', 'useIntervalFn', 'useTimeout', 'useTimeoutFn'],
  'animation frame': ['useRafFn', 'useTransition'],
};

export function suggestComposables(useCase: string, maxSuggestions: number = 5): SuggestionResult[] {
  const data = loadComposables();
  const ucLower = useCase.toLowerCase();
  const tokens = tokenize(ucLower);
  const scored = new Map<string, { score: number; reason: string }>();

  // Check direct use-case mappings
  for (const [pattern, names] of Object.entries(USE_CASE_MAP)) {
    const similarity = computeSimilarity(ucLower, pattern);
    if (similarity > 0.3) {
      for (let i = 0; i < names.length; i++) {
        const name = names[i];
        const rank = Math.round(similarity * 100) - i * 5;
        const existing = scored.get(name);
        if (!existing || existing.score < rank) {
          scored.set(name, { score: rank, reason: `Matches use-case pattern: "${pattern}"` });
        }
      }
    }
  }

  // Token-based matching against all composables
  for (const c of data) {
    const nameTokens = extractKeywords(c.name);
    const descTokens = tokenize(c.description.toLowerCase());

    let tokenScore = 0;
    const matchedTokens: string[] = [];

    for (const token of tokens) {
      if (nameTokens.some(nt => nt.includes(token) || token.includes(nt))) {
        tokenScore += 15;
        matchedTokens.push(token);
      } else if (descTokens.some(dt => dt.includes(token) || token.includes(dt))) {
        tokenScore += 8;
        matchedTokens.push(token);
      } else if (c.category.toLowerCase().includes(token)) {
        tokenScore += 5;
        matchedTokens.push(token);
      }
    }

    if (tokenScore > 0) {
      const existing = scored.get(c.name);
      if (!existing || existing.score < tokenScore) {
        scored.set(c.name, {
          score: tokenScore,
          reason: `Keyword matches: ${matchedTokens.join(', ')}`,
        });
      }
    }
  }

  // Convert to results with composable data
  const results: SuggestionResult[] = [];
  for (const [name, { score, reason }] of scored) {
    const composable = data.find(c => c.name === name);
    if (composable) {
      results.push({ composable, score, reason });
    }
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSuggestions);
}

export function listCategories(packageFilter?: string): Array<{ category: string; count: number; packages: string[] }> {
  const data = loadComposables();
  const catMap = new Map<string, { count: number; packages: Set<string> }>();

  for (const c of data) {
    if (packageFilter && c.package.toLowerCase() !== packageFilter.toLowerCase()) continue;
    const existing = catMap.get(c.category);
    if (existing) {
      existing.count++;
      existing.packages.add(c.package);
    } else {
      catMap.set(c.category, { count: 1, packages: new Set([c.package]) });
    }
  }

  return Array.from(catMap.entries())
    .map(([category, { count, packages }]) => ({
      category,
      count,
      packages: Array.from(packages).sort(),
    }))
    .sort((a, b) => b.count - a.count);
}

function extractKeywords(name: string): string[] {
  // "useMouse" → ["mouse"], "onClickOutside" → ["click", "outside"]
  const withoutPrefix = name.replace(/^(use|on)/, '');
  const parts = withoutPrefix.replace(/([A-Z])/g, ' $1').trim().toLowerCase().split(/\s+/);
  return parts.filter(p => p.length > 1);
}

function tokenize(text: string): string[] {
  return text
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 2);
}

function computeSimilarity(a: string, b: string): number {
  const tokensA = new Set(tokenize(a));
  const tokensB = new Set(tokenize(b));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let overlap = 0;
  for (const t of tokensA) {
    for (const tb of tokensB) {
      if (t === tb || t.includes(tb) || tb.includes(t)) {
        overlap++;
        break;
      }
    }
  }

  return overlap / Math.max(tokensA.size, tokensB.size);
}
