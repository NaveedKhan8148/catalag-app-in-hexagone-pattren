// ============================================================
// CATALOG REPOSITORY PORT  (the "port" in hexagonal architecture)
//
// A TypeScript interface — the engine depends only on this shape.
// The concrete adapter (InMemory, DynamoDB, Postgres…) is injected
// at runtime via ServiceContext. The engine never imports adapters.
// ============================================================

import type { Product, UpdateProductInput } from './types.js';

export interface CatalogRepositoryPort {
  findById(organizationId: string, productId: string): Promise<Product | null>;
  findAll(organizationId: string): Promise<Product[]>;
  save(product: Product): Promise<Product>;
  update(organizationId: string, productId: string, data: Partial<Product>): Promise<Product>;
  softDelete(organizationId: string, productId: string): Promise<void>;
}
