// ============================================================
// DOMAIN TYPES  — zero AWS / Express imports
// Every type the engine needs lives here.
// ============================================================

// ── Allowed values ────────────────────────────────────────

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

// ── Core domain entity ────────────────────────────────────

export interface Product {
  id: string;
  organizationId: string;
  name: string;
  pricePerUnit: number;
  unit: Unit;
  category: Category;
  description: string;
  status: 'ACTIVE' | 'DELETED';
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}

// ── Command input shapes ──────────────────────────────────

export type CreateProductInput = {
  organizationId: string;
  name: string;
  pricePerUnit: number;
  unit: Unit;
  category: Category;
  description?: string;
};

export type UpdateProductInput = Partial<
  Pick<Product, 'name' | 'pricePerUnit' | 'unit' | 'category' | 'description'>
>;

// ── Discriminated union result ────────────────────────────
// Every command returns one of these — never throws for business errors.

export type CommandResult<T> =
  | { success: true; data: T }
  | { success: false; code: string; message: string };

// ── Validation ────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateCreateInput(input: Partial<CreateProductInput>): ValidationResult {
  const errors: string[] = [];

  if (!input.name?.trim())             errors.push('Name is required');
  if ((input.name?.length ?? 0) > 120) errors.push('Name must be ≤ 120 characters');
  if (input.pricePerUnit == null)       errors.push('Price is required');
  if (Number(input.pricePerUnit) < 0)  errors.push('Price cannot be negative');
  if (!input.unit)                      errors.push('Unit is required');
  if (!input.category)                  errors.push('Category is required');

  return { valid: errors.length === 0, errors };
}