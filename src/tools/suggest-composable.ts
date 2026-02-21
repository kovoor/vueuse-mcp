import { z } from 'zod';
import { suggestComposables } from '../data/search-index.js';

export const suggestComposableSchema = z.object({
  useCase: z.string().min(1).describe('Natural language description of what you want to do (e.g. "persist data in browser", "detect screen size")'),
  maxSuggestions: z.number().min(1).max(20).optional().default(5).describe('Maximum number of suggestions (default 5)'),
});

export type SuggestComposableInput = z.infer<typeof suggestComposableSchema>;

export function handleSuggestComposable(input: SuggestComposableInput): string {
  const results = suggestComposables(input.useCase, input.maxSuggestions);

  if (results.length === 0) {
    return `No composables found for use case: "${input.useCase}". Try rephrasing or use search_composables with specific keywords.`;
  }

  const suggestions = results.map((r, i) => {
    const pkg = `@vueuse/${r.composable.package}`;
    return `${i + 1}. **${r.composable.name}** (${pkg}) — relevance: ${r.score}\n   ${r.composable.description || 'No description available'}\n   _${r.reason}_`;
  });

  return [
    `Suggestions for "${input.useCase}":\n`,
    ...suggestions,
    '\n---',
    '**Note:** Multiple options are provided because each has different trade-offs.',
    'Please ask the user which composable best fits their specific needs before proceeding.',
    'Use `get_composable_docs` to retrieve full documentation for any of these.',
  ].join('\n\n');
}
