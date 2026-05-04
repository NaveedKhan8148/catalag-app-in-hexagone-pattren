// ============================================================
// DELETE PRODUCT COMMAND  — soft delete (status = DELETED)
// Hard deletes never happen; this mirrors msvc-catalog behaviour.
// ============================================================

import type { ServiceContext } from '../context.js';
import type { CommandResult, Product } from '../types.js';

export class DeleteProductCommand {
  constructor(private readonly ctx: ServiceContext) {}

  async execute(organizationId: string, productId: string): Promise<CommandResult<Product>> {
    const existing = await this.ctx.repository.findById(organizationId, productId);

    if (!existing) {
      return { success: false, code: 'NOT_FOUND', message: 'Product not found' };
    }
    if (existing.status === 'DELETED') {
      return { success: false, code: 'ALREADY_DELETED', message: 'Product already deleted' };
    }

    const deleted = await this.ctx.repository.update(organizationId, productId, {
      status:    'DELETED',
      updatedAt: new Date().toISOString(),
    });

    return { success: true, data: deleted };
  }
}