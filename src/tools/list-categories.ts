import { z } from 'zod';
import { listCategories } from '../data/search-index.js';

export const listCategoriesSchema = z.object({
  package: z.string().optional().describe('Filter by package (e.g. "core", "shared", "integrations")'),
});

export type ListCategoriesInput = z.infer<typeof listCategoriesSchema>;

export function handleListCategories(input: ListCategoriesInput): string {
  const categories = listCategories(input.package);

  if (categories.length === 0) {
    return input.package
      ? `No categories found in package "${input.package}".`
      : 'No categories found.';
  }

  const lines = categories.map(c => {
    const pkgs = c.packages.join(', ');
    return `- **${c.category}** — ${c.count} composable(s) [${pkgs}]`;
  });

  const header = input.package
    ? `Categories in @vueuse/${input.package}:`
    : 'All VueUse categories:';

  return `${header}\n\n${lines.join('\n')}\n\nTotal: ${categories.length} categories, ${categories.reduce((sum, c) => sum + c.count, 0)} composables`;
}
