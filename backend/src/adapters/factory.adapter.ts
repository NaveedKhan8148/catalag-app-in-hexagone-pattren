// ============================================================
// FACTORY ADAPTER
//
// Single place to decide which concrete adapter is used.
// To swap to DynamoDB:
//   1. Create DynamoDBCatalogRepository implementing the port
//   2. Change the one line marked below
//
// Nothing in handlers or commands ever changes.
// ============================================================

import type { CatalogRepositoryPort } from '../engine/catalog.repository.port.js';
import { InMemoryCatalogRepository } from './in-memory.repository.js';

let instance: CatalogRepositoryPort | null = null;

export interface FactoryOptions {
  fresh?: boolean;
}

export function createCatalogRepository(options?: FactoryOptions): CatalogRepositoryPort {
  if (!options?.fresh && instance) return instance;

  // ↓ Swap this line to use a different adapter
  const repo: CatalogRepositoryPort = new InMemoryCatalogRepository();

  if (!options?.fresh) instance = repo;
  return repo;
}

/** Reset singleton — useful between test cases */
export function resetAdapters(): void {
  instance = null;
}