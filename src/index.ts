#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { searchComposablesSchema, handleSearchComposables } from './tools/search-composables.js';
import { getComposableDocsSchema, handleGetComposableDocs } from './tools/get-composable-docs.js';
import { suggestComposableSchema, handleSuggestComposable } from './tools/suggest-composable.js';
import { listCategoriesSchema, handleListCategories } from './tools/list-categories.js';
import type { SearchComposablesInput } from './tools/search-composables.js';
import type { GetComposableDocsInput } from './tools/get-composable-docs.js';
import type { SuggestComposableInput } from './tools/suggest-composable.js';
import type { ListCategoriesInput } from './tools/list-categories.js';

const server = new McpServer({
  name: 'vueuse',
  version: '1.0.0',
});

server.tool(
  'search_composables',
  'Search VueUse composables by name, keyword, or concept. Returns ranked results with brief descriptions.',
  searchComposablesSchema.shape,
  async (input) => ({
    content: [{ type: 'text' as const, text: handleSearchComposables(input as SearchComposablesInput) }],
  })
);

server.tool(
  'get_composable_docs',
  'Get full documentation for a specific VueUse composable — signature, types, options, examples, and related functions.',
  getComposableDocsSchema.shape,
  async (input) => ({
    content: [{ type: 'text' as const, text: handleGetComposableDocs(input as GetComposableDocsInput) }],
  })
);

server.tool(
  'suggest_composable',
  'Describe a use case in natural language and get ranked composable suggestions with trade-offs. Always presents multiple options for the user to choose from.',
  suggestComposableSchema.shape,
  async (input) => ({
    content: [{ type: 'text' as const, text: handleSuggestComposable(input as SuggestComposableInput) }],
  })
);

server.tool(
  'list_categories',
  'List all VueUse categories with composable counts and package info. Optionally filter by package.',
  listCategoriesSchema.shape,
  async (input) => ({
    content: [{ type: 'text' as const, text: handleListCategories(input as ListCategoriesInput) }],
  })
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('Server error:', err);
  process.exit(1);
});
