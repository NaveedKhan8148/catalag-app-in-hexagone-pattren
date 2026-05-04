// ============================================================
// UPDATE PRODUCT COMMAND
// ============================================================

import type { ServiceContext } from '../context.js';
import type { UpdateProductInput, CommandResult, Product } from '../types.js';

const ALLOWED_FIELDS: (keyof UpdateProductInput)[] = [
  'name',
  'pricePerUnit',
  'unit',
  'category',
  'description',
];

export class UpdateProductCommand {
  constructor(private readonly ctx: ServiceContext) {}

  async execute(
    organizationId: string,
    productId: string,
    input: UpdateProductInput,
  ): Promise<CommandResult<Product>> {
    // 1. Guard: item must exist in this organisation
    const existing = await this.ctx.repository.findById(organizationId, productId);
    if (!existing) {
      return { success: false, code: 'NOT_FOUND', message: 'Product not found' };
    }
    if (existing.status === 'DELETED') {
      return { success: false, code: 'GONE', message: 'Product has been deleted' };
    }

    // 2. Whitelist fields — prevent id / organizationId tampering
    const patch: Partial<Product> = {};
    for (const key of ALLOWED_FIELDS) {
      if (input[key] !== undefined) {
        (patch as Record<string, unknown>)[key] = input[key];
      }
    }

    // 3. Validate patched values
    if (patch.pricePerUnit !== undefined && Number(patch.pricePerUnit) < 0) {
      return { success: false, code: 'VALIDATION_FAILED', message: 'Price cannot be negative' };
    }
    if (patch.name !== undefined && !(patch.name as string).trim()) {
      return { success: false, code: 'VALIDATION_FAILED', message: 'Name cannot be empty' };
    }

    patch.updatedAt = new Date().toISOString();

    const updated = await this.ctx.repository.update(organizationId, productId, patch);
    return { success: true, data: updated };
  }
}