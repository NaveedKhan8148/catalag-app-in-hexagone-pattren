// ============================================================
// SERVICE CONTEXT
//
// The bag of dependencies injected into every Command.
// Commands depend on this interface — not on concrete adapters.
// ============================================================
 
import type { CatalogRepositoryPort } from './catalog.repository.port.js';
 
export interface ServiceContext {
  repository: CatalogRepositoryPort;
}