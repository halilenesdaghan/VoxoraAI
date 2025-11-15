import { Router } from 'express';
import {
  TenantController,
  createTenantSchema,
  updateTenantSchema,
  tenantIdSchema,
} from '../controllers/tenant.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
const tenantController = new TenantController();

/**
 * All tenant routes require authentication
 */
router.use(authenticate);

/**
 * GET /api/v1/tenants
 * Get all tenants (ADMIN only)
 */
router.get('/', authorize('ADMIN'), tenantController.getAll.bind(tenantController));

/**
 * GET /api/v1/tenants/:id
 * Get tenant by ID
 */
router.get(
  '/:id',
  validate(tenantIdSchema),
  tenantController.getById.bind(tenantController)
);

/**
 * POST /api/v1/tenants
 * Create new tenant (ADMIN only)
 */
router.post(
  '/',
  authorize('ADMIN'),
  validate(createTenantSchema),
  tenantController.create.bind(tenantController)
);

/**
 * PUT /api/v1/tenants/:id
 * Update tenant (ADMIN only)
 */
router.put(
  '/:id',
  authorize('ADMIN'),
  validate(tenantIdSchema),
  validate(updateTenantSchema),
  tenantController.update.bind(tenantController)
);

/**
 * DELETE /api/v1/tenants/:id
 * Delete tenant (ADMIN only)
 */
router.delete(
  '/:id',
  authorize('ADMIN'),
  validate(tenantIdSchema),
  tenantController.delete.bind(tenantController)
);

export default router;
