import { z } from 'zod';
import { searchComposables } from '../data/search-index.js';

export const searchComposablesSchema = z.object({
  query: z.string().min(1).describe('Search query — function name, keyword, or concept'),
  category: z.string().optional().describe('Filter by category (e.g. "Browser", "State", "Sensors")'),
  package: z.string().optional().describe('Filter by package (e.g. "core", "shared", "integrations")'),
  limit: z.number().min(1).max(100).optional().default(10).describe('Max results to return (default 10)'),
});

export type SearchComposablesInput = z.infer<typeof searchComposablesSchema>;

export function handleSearchComposables(input: SearchComposablesInput): string {
  const results = searchComposables(input.query, {
    category: input.category,
    package: input.package,
    limit: input.limit,
  });

  if (results.length === 0) {
    return `No composables found matching "${input.query}". Try a broader query or check available categories with list_categories.`;
  }

  const lines = results.map((r, i) => {
    const pkg = `@vueuse/${r.composable.package}`;
    return `${i + 1}. **${r.composable.name}** (${pkg}) — score: ${r.score}, match: ${r.matchType}\n   ${r.composable.description || 'No description available'}`;
  });

  return `Found ${results.length} composable(s) for "${input.query}":\n\n${lines.join('\n\n')}`;
}
