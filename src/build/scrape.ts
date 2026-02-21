import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKAGES, type PackageName } from './config.js';
import { discoverComposables, fetchComposableFiles } from './github-fetch.js';
import { parseMarkdown } from './parse-markdown.js';
import { parseTypes } from './parse-types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface ComposableData {
  name: string;
  package: string;
  category: string;
  description: string;
  related: string[];
  alias: string[];
  examples: string[];
  signature: string | null;
  interfaces: Array<{
    name: string;
    properties: Array<{
      name: string;
      type: string;
      optional: boolean;
      description: string;
      default?: string;
    }>;
    raw: string;
  }>;
  rawTypeExports: string[];
  docsUrl: string;
}

async function scrapePackage(pkg: PackageName): Promise<ComposableData[]> {
  console.log(`Discovering composables in @vueuse/${pkg}...`);
  const names = await discoverComposables(pkg);
  console.log(`  Found ${names.length} composables in ${pkg}`);

  const results: ComposableData[] = [];

  for (const name of names) {
    const files = await fetchComposableFiles(pkg, name);
    if (!files.markdown && !files.typescript) {
      console.log(`  Skipping ${name}: no files found`);
      continue;
    }

    const md = files.markdown ? parseMarkdown(files.markdown) : {
      category: 'Utilities',
      related: [],
      alias: [],
      description: '',
      examples: [],
    };

    const ts = files.typescript ? parseTypes(files.typescript) : {
      interfaces: [],
      signature: null,
      rawExports: [],
    };

    results.push({
      name,
      package: pkg,
      category: md.category,
      description: md.description,
      related: md.related,
      alias: md.alias,
      examples: md.examples,
      signature: ts.signature,
      interfaces: ts.interfaces,
      rawTypeExports: ts.rawExports,
      docsUrl: `https://vueuse.org/${pkg}/${name}/`,
    });
  }

  return results;
}

async function main() {
  console.log('Starting VueUse composables scrape...\n');
  const allComposables: ComposableData[] = [];

  for (const pkg of PACKAGES) {
    try {
      const composables = await scrapePackage(pkg);
      allComposables.push(...composables);
      console.log(`  Completed ${pkg}: ${composables.length} composables\n`);
    } catch (err) {
      console.error(`  Error scraping ${pkg}:`, err);
    }
  }

  if (allComposables.length === 0) {
    console.error('Error: No composables were scraped. Aborting to avoid writing empty data.');
    process.exit(1);
  }

  const outPath = resolve(__dirname, '..', 'data', 'composables.json');
  writeFileSync(outPath, JSON.stringify(allComposables, null, 2));
  console.log(`\nDone! Wrote ${allComposables.length} composables to ${outPath}`);
  console.log(`File size: ${(Buffer.byteLength(JSON.stringify(allComposables)) / 1024).toFixed(1)} KB`);
}

main().catch(err => {
  console.error('Scrape failed:', err);
  process.exit(1);
});
