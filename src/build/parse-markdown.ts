import matter from 'gray-matter';

export interface ParsedMarkdown {
  category: string;
  related: string[];
  alias: string[];
  description: string;
  examples: string[];
}

export function parseMarkdown(content: string): ParsedMarkdown {
  const { data: frontmatter, content: body } = matter(content);

  const category = frontmatter.category || 'Utilities';
  const related = Array.isArray(frontmatter.related) ? frontmatter.related : [];
  const alias = Array.isArray(frontmatter.alias)
    ? frontmatter.alias
    : typeof frontmatter.alias === 'string'
      ? [frontmatter.alias]
      : [];

  // Extract first meaningful paragraph as description
  const lines = body.split('\n');
  let description = '';
  let inCodeBlock = false;
  for (const line of lines) {
    if (line.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;
    if (line.startsWith('#')) continue;
    if (line.startsWith(':::')) continue;

    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('<') && !trimmed.startsWith('|') && !trimmed.startsWith('- ')) {
      description = trimmed;
      break;
    }
  }

  // Extract fenced code blocks
  const examples: string[] = [];
  const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
  let match;
  while ((match = codeBlockRegex.exec(body)) !== null) {
    const lang = match[1];
    const code = match[2].trim();
    if (['vue', 'html', 'ts', 'typescript', 'js', 'javascript'].includes(lang) && code.length < 2000) {
      examples.push(`\`\`\`${lang}\n${code}\n\`\`\``);
    }
  }

  return { category, related, alias, description, examples: examples.slice(0, 3) };
}
