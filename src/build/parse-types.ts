export interface TypeProperty {
  name: string;
  type: string;
  optional: boolean;
  description: string;
  default?: string;
}

export interface ParsedInterface {
  name: string;
  properties: TypeProperty[];
  raw: string;
}

export interface ParsedTypes {
  interfaces: ParsedInterface[];
  signature: string | null;
  rawExports: string[];
}

export function parseTypes(content: string): ParsedTypes {
  const interfaces: ParsedInterface[] = [];
  const rawExports: string[] = [];

  // Extract interfaces
  const interfaceRegex = /(?:export\s+)?interface\s+(\w+)(?:\s+extends\s+[^{]+)?\s*\{([\s\S]*?)\n\}/g;
  let match;
  while ((match = interfaceRegex.exec(content)) !== null) {
    const name = match[1];
    const body = match[2];
    const raw = match[0];
    const properties = parseInterfaceBody(body);
    interfaces.push({ name, properties, raw });
  }

  // Extract type aliases
  const typeAliasRegex = /export\s+type\s+(\w+)\s*=\s*([^;]+);/g;
  while ((match = typeAliasRegex.exec(content)) !== null) {
    rawExports.push(match[0]);
  }

  // Extract main function signature
  let signature: string | null = null;
  const fnRegex = /export\s+(?:declare\s+)?function\s+(use\w+|on\w+)\s*(<[^>]*>)?\s*\(([^)]*)\)\s*:\s*([^{;]+)/;
  const fnMatch = fnRegex.exec(content);
  if (fnMatch) {
    signature = fnMatch[0].trim();
  }

  return { interfaces, signature, rawExports };
}

function parseInterfaceBody(body: string): TypeProperty[] {
  const properties: TypeProperty[] = [];
  const lines = body.split('\n');

  let currentComment = '';
  for (const line of lines) {
    const trimmed = line.trim();

    // Collect JSDoc comments
    const commentMatch = trimmed.match(/\/\*\*?\s*(.*?)\s*\*?\*?\//);
    if (commentMatch) {
      currentComment = commentMatch[1];
      continue;
    }
    if (trimmed.startsWith('/**') || trimmed.startsWith('*') || trimmed.startsWith('*/')) {
      if (trimmed.startsWith('*') && !trimmed.startsWith('*/') && !trimmed.startsWith('/**')) {
        currentComment += (currentComment ? ' ' : '') + trimmed.replace(/^\*\s*/, '').trim();
      }
      continue;
    }
    if (trimmed.startsWith('//')) {
      currentComment = trimmed.replace(/^\/\/\s*/, '');
      continue;
    }

    // Parse property
    const propMatch = trimmed.match(/^(\w+)(\?)?:\s*(.+?)(?:\s*\/\/\s*(.+))?$/);
    if (propMatch) {
      const name = propMatch[1];
      const optional = propMatch[2] === '?';
      let type = propMatch[3].replace(/;?\s*$/, '');
      const inlineComment = propMatch[4] || '';

      // Extract default value from comment
      let defaultVal: string | undefined;
      const defaultMatch = (currentComment + ' ' + inlineComment).match(/default[s:]?\s*[`']?([^`'\n,)]+)[`']?/i);
      if (defaultMatch) {
        defaultVal = defaultMatch[1].trim();
      }

      properties.push({
        name,
        type,
        optional,
        description: (currentComment + (inlineComment ? ' ' + inlineComment : '')).trim(),
        default: defaultVal,
      });
      currentComment = '';
    }
  }

  return properties;
}
