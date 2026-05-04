// ============================================================
// FRONTEND DOMAIN TYPES
//
// Mirror of backend engine/types.ts — kept in sync manually.
// In a monorepo you'd share the engine package directly.
// ============================================================

export const UNITS = [
  'ITEM',
  'KILOGRAM',
  'GRAM',
  'LITER',
  'MILLILITER',
  'POUNDS',
  'OUNCES',
  'METER',
  'CENTIMETER',
] as const;

export type Unit = (typeof UNITS)[number];

export const CATEGORIES = [
  'FOOD',
  'BEVERAGE',
  'BAKERY',
  'DAIRY',
  'PRODUCE',
  'MEAT',
  'FROZEN',
  'SNACKS',
  'OTHER',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Product {
  id: string;
  organizationId: string;
  name: string;
  pricePerUnit: number;
  unit: Unit;
  category: Category;
  description: string;
  status: 'ACTIVE' | 'DELETED';
  createdAt: string;
  updatedAt: string;
}

export type CreateProductInput = {
  name: string;
  pricePerUnit: number;
  unit: Unit;
  category: Category;
  description?: string;
};

export type UpdateProductInput = Partial<CreateProductInput>;

export interface ApiError {
  error: string;
  message: string;
}
