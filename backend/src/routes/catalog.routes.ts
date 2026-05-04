// ============================================================
// CATALOG ROUTES — mirrors template.yml API paths
// ============================================================

import { Router } from 'express';
import {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../handlers/catalog-crud.js';

const router = Router({ mergeParams: true });

router.get('/',             listProducts);
router.get('/:catalogId',   getProductById);
router.post('/',            createProduct);
router.put('/:catalogId',   updateProduct);
router.delete('/:catalogId', deleteProduct);

export default router;
