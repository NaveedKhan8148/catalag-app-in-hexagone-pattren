// ============================================================
// SERVICE CONTEXT FACTORY
//
// Builds the ServiceContext that gets passed to every Command.
// This is the only file allowed to import from both engine/ and adapters/.
// ============================================================

import type { ServiceContext } from './engine/context.js';
import { createCatalogRepository } from './adapters/factory.adapter.js';

let ctx: ServiceContext | null = null;

export interface ContextOptions {
  fresh?: boolean;
}

export function getServiceContext(options?: ContextOptions): ServiceContext {
  if (!options?.fresh && ctx) return ctx;

  ctx = {
    repository: createCatalogRepository(options),
  };

  return ctx;
}