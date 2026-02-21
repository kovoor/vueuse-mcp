export interface TypeProperty {
  name: string;
  type: string;
  optional: boolean;
  description: string;
  default?: string;
}

export interface InterfaceData {
  name: string;
  properties: TypeProperty[];
  raw: string;
}

export interface ComposableData {
  name: string;
  package: string;
  category: string;
  description: string;
  related: string[];
  alias: string[];
  examples: string[];
  signature: string | null;
  interfaces: InterfaceData[];
  rawTypeExports: string[];
  docsUrl: string;
}

export interface SearchResult {
  composable: ComposableData;
  score: number;
  matchType: string;
}

export interface SuggestionResult {
  composable: ComposableData;
  score: number;
  reason: string;
}
