// ============================================================
// CREATE PRODUCT COMMAND
//
// All creation business logic lives here.
// Zero knowledge of Express, DynamoDB, or HTTP.
// Fully testable by injecting an InMemory adapter.
// ============================================================

import { randomUUID } from 'crypto';
import type { ServiceContext } from '../context.js';
import type { CreateProductInput, CommandResult, Product } from '../types.js';
import { validateCreateInput } from '../types.js';

export class CreateProductCommand {
  constructor(private readonly ctx: ServiceContext) {}

  async execute(input: Partial<CreateProductInput>): Promise<CommandResult<Product>> {
    // 1. Validate
    const { valid, errors } = validateCreateInput(input);
    if (!valid) {
      return { success: false, code: 'VALIDATION_FAILED', message: errors.join(', ') };
    }

    // Safe cast — validation above guarantees required fields exist
    const safe = input as CreateProductInput;

    // 2. Build domain entity
    const now = new Date().toISOString();
    const product: Product = {
      id:             randomUUID(),
      organizationId: safe.organizationId,
      name:           safe.name.trim(),
      pricePerUnit:   Number(safe.pricePerUnit),
      unit:           safe.unit,
      category:       safe.category,
      description:    safe.description?.trim() ?? '',
      status:         'ACTIVE',
      createdAt:      now,
      updatedAt:      now,
    };

    // 3. Persist through the port — adapter is unknown here
    const saved = await this.ctx.repository.save(product);
    return { success: true, data: saved };
  }
}