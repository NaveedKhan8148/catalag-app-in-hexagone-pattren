// ============================================================
// ENGINE PUBLIC API — import everything engine-related from here
// ============================================================

export type { Product, CreateProductInput, UpdateProductInput, CommandResult, Unit, Category } from './types.js';
export { UNITS, CATEGORIES, validateCreateInput } from './types.js';
export type { CatalogRepositoryPort } from './catalog.repository.port.js';
export type { ServiceContext } from './context.js';
export { CreateProductCommand } from './commands/create-product.command.js';
export { UpdateProductCommand } from './commands/update-product.command.js';
export { DeleteProductCommand } from './commands/delete-product.command.js';