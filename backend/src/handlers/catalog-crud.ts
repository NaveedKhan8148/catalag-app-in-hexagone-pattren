// ============================================================
// CATALOG CRUD HANDLERS
//
// Handlers are intentionally thin:
//   1. Parse typed params from the request
//   2. Call the Command (all business logic lives there)
//   3. Map CommandResult → HTTP response
//
// No business logic here. No direct DB access.
// ============================================================

import type { Request, Response } from 'express';
import type { CommandResult } from '../engine/types.js';
import {
  CreateProductCommand,
  UpdateProductCommand,
  DeleteProductCommand,
} from '../engine/index.js';
import { getServiceContext } from '../service-context.js';

// ── Helpers ───────────────────────────────────────────────

const ERROR_STATUS: Record<string, number> = {
  NOT_FOUND:       404,
  GONE:            410,
  VALIDATION_FAILED: 400,
  ALREADY_DELETED: 409,
  FORBIDDEN:       403,
};

function sendResult<T>(res: Response, result: CommandResult<T>): void {
  if (!result.success) {
    const status = ERROR_STATUS[result.code] ?? 500;
    res.status(status).json({ error: result.code, message: result.message });
    return;
  }
  res.json(result.data);
}

// ── Handlers ──────────────────────────────────────────────

/** GET /organizations/:organizationId/catalogs */
export async function listProducts(req: Request, res: Response): Promise<void> {
  try {
    const { organizationId } = req.params;
    const products = await getServiceContext().repository.findAll(organizationId);
    res.json(products);
  } catch (err) {
    console.error('[listProducts]', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: (err as Error).message });
  }
}

/** GET /organizations/:organizationId/catalogs/:catalogId */
export async function getProductById(req: Request, res: Response): Promise<void> {
  try {
    const { organizationId, catalogId } = req.params;
    const product = await getServiceContext().repository.findById(organizationId, catalogId);
    if (!product || product.status === 'DELETED') {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found' });
      return;
    }
    res.json(product);
  } catch (err) {
    console.error('[getProductById]', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: (err as Error).message });
  }
}

/** POST /organizations/:organizationId/catalogs */
export async function createProduct(req: Request, res: Response): Promise<void> {
  try {
    const { organizationId } = req.params;
    const result = await new CreateProductCommand(getServiceContext()).execute({
      ...req.body,
      organizationId,
    });
    if (result.success) res.status(201);
    sendResult(res, result);
  } catch (err) {
    console.error('[createProduct]', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: (err as Error).message });
  }
}

/** PUT /organizations/:organizationId/catalogs/:catalogId */
export async function updateProduct(req: Request, res: Response): Promise<void> {
  try {
    const { organizationId, catalogId } = req.params;
    const result = await new UpdateProductCommand(getServiceContext()).execute(
      organizationId,
      catalogId,
      req.body,
    );
    sendResult(res, result);
  } catch (err) {
    console.error('[updateProduct]', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: (err as Error).message });
  }
}

/** DELETE /organizations/:organizationId/catalogs/:catalogId */
export async function deleteProduct(req: Request, res: Response): Promise<void> {
  try {
    const { organizationId, catalogId } = req.params;
    const result = await new DeleteProductCommand(getServiceContext()).execute(
      organizationId,
      catalogId,
    );
    sendResult(res, result);
  } catch (err) {
    console.error('[deleteProduct]', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: (err as Error).message });
  }
}
