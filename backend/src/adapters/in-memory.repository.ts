// ============================================================
// IN-MEMORY CATALOG REPOSITORY
//
// Implements CatalogRepositoryPort using a plain Map.
// Data resets on server restart — perfect for local dev.
// Swap for DynamoDBCatalogRepository in production by
// changing ONE line in factory.adapter.ts.
// ============================================================

import type { CatalogRepositoryPort } from '../engine/catalog.repository.port.js';
import type { Product } from '../engine/types.js';

export class InMemoryCatalogRepository implements CatalogRepositoryPort {
  private readonly store = new Map<string, Product>();

  constructor() {
    this.seed();
  }

  // ── Port implementation ───────────────────────────────────

  async findById(organizationId: string, productId: string): Promise<Product | null> {
    return this.store.get(this.key(organizationId, productId)) ?? null;
  }

  async findAll(organizationId: string): Promise<Product[]> {
    const results: Product[] = [];
    for (const [k, item] of this.store) {
      if (k.startsWith(`${organizationId}#`) && item.status !== 'DELETED') {
        results.push(item);
      }
    }
    return results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async save(product: Product): Promise<Product> {
    this.store.set(this.key(product.organizationId, product.id), { ...product });
    return { ...product };
  }

  async update(
    organizationId: string,
    productId: string,
    patch: Partial<Product>,
  ): Promise<Product> {
    const k = this.key(organizationId, productId);
    const existing = this.store.get(k);
    if (!existing) throw new Error(`Product ${productId} not found in store`);
    const updated: Product = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    this.store.set(k, updated);
    return { ...updated };
  }

  async softDelete(organizationId: string, productId: string): Promise<void> {
    await this.update(organizationId, productId, { status: 'DELETED' });
  }

  // ── Private helpers ───────────────────────────────────────

  private key(orgId: string, productId: string): string {
    return `${orgId}#${productId}`;
  }

  /** Pre-seed realistic data so the UI isn't empty on first run */
  private seed(): void {
    const org = 'ORG-001';
    const now = Date.now();

    const items: Array<Omit<Product, 'organizationId' | 'status' | 'createdAt' | 'updatedAt'>> = [
      { id: 'prod-001', name: 'Sourdough Bread',  pricePerUnit: 8.50,  unit: 'ITEM',     category: 'BAKERY',   description: 'Freshly baked daily' },
      { id: 'prod-002', name: 'Whole Milk',        pricePerUnit: 3.20,  unit: 'LITER',    category: 'DAIRY',    description: 'Full-fat farm milk' },
      { id: 'prod-003', name: 'Arabica Coffee',    pricePerUnit: 22.00, unit: 'KILOGRAM', category: 'BEVERAGE', description: 'Single-origin Ethiopian' },
      { id: 'prod-004', name: 'Chicken Breast',    pricePerUnit: 12.00, unit: 'KILOGRAM', category: 'MEAT',     description: 'Free-range, boneless' },
      { id: 'prod-005', name: 'Orange Juice',      pricePerUnit: 5.50,  unit: 'LITER',    category: 'BEVERAGE', description: 'Freshly squeezed' },
    ];

    items.forEach((item, i) => {
      const ts = new Date(now - i * 86_400_000).toISOString();
      const product: Product = {
        ...item,
        organizationId: org,
        status:         'ACTIVE',
        createdAt:      ts,
        updatedAt:      ts,
      };
      this.store.set(this.key(org, item.id), product);
    });
  }
}
