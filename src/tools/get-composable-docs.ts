import { z } from 'zod';
import { getComposable } from '../data/search-index.js';

export const getComposableDocsSchema = z.object({
  name: z.string().min(1).describe('Exact composable function name (e.g. "useMouse", "onClickOutside")'),
});

export type GetComposableDocsInput = z.infer<typeof getComposableDocsSchema>;

export function handleGetComposableDocs(input: GetComposableDocsInput): string {
  const c = getComposable(input.name);

  if (!c) {
    return `Composable "${input.name}" not found. Use search_composables to find the correct name.`;
  }

  const sections: string[] = [];

  // Header
  sections.push(`# ${c.name}\n`);
  sections.push(`**Package:** \`@vueuse/${c.package}\``);
  sections.push(`**Category:** ${c.category}`);
  sections.push(`**Docs:** ${c.docsUrl}`);

  // Import
  sections.push(`\n## Import\n\`\`\`ts\nimport { ${c.name} } from '@vueuse/${c.package}'\n\`\`\``);

  // Description
  if (c.description) {
    sections.push(`\n## Description\n${c.description}`);
  }

  // Signature
  if (c.signature) {
    sections.push(`\n## Signature\n\`\`\`ts\n${c.signature}\n\`\`\``);
  }

  // Interfaces
  if (c.interfaces.length > 0) {
    sections.push('\n## Type Declarations');
    for (const iface of c.interfaces) {
      sections.push(`\n### ${iface.name}`);
      if (iface.properties.length > 0) {
        const rows = iface.properties.map(p => {
          const opt = p.optional ? '?' : '';
          const def = p.default ? ` (default: \`${p.default}\`)` : '';
          return `| \`${p.name}${opt}\` | \`${p.type}\` | ${p.description}${def} |`;
        });
        sections.push(`| Property | Type | Description |\n|---|---|---|\n${rows.join('\n')}`);
      } else {
        sections.push(`\`\`\`ts\n${iface.raw}\n\`\`\``);
      }
    }
  }

  // Raw type exports
  if (c.rawTypeExports.length > 0) {
    sections.push(`\n## Additional Types\n\`\`\`ts\n${c.rawTypeExports.join('\n')}\n\`\`\``);
  }

  // Examples
  if (c.examples.length > 0) {
    sections.push('\n## Usage Examples');
    for (const example of c.examples) {
      sections.push(`\n${example}`);
    }
  }

  // Related
  if (c.related.length > 0) {
    sections.push(`\n## Related\n${c.related.map(r => `- ${r}`).join('\n')}`);
  }

  // Aliases
  if (c.alias.length > 0) {
    sections.push(`\n## Aliases\n${c.alias.map(a => `- \`${a}\``).join('\n')}`);
  }

  return sections.join('\n');
}
