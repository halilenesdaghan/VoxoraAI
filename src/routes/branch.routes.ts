import { Router } from 'express';
import {
  BranchController,
  createBranchSchema,
  updateBranchSchema,
  branchIdSchema,
} from '../controllers/branch.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
const branchController = new BranchController();

/**
 * All branch routes require authentication
 */
router.use(authenticate);

/**
 * GET /api/v1/branches
 * Get all branches (with optional tenantId filter)
 */
router.get('/', branchController.getAll.bind(branchController));

/**
 * GET /api/v1/branches/:id
 * Get branch by ID
 */
router.get(
  '/:id',
  validate(branchIdSchema),
  branchController.getById.bind(branchController)
);

/**
 * POST /api/v1/branches
 * Create new branch (ADMIN only)
 */
router.post(
  '/',
  authorize('ADMIN'),
  validate(createBranchSchema),
  branchController.create.bind(branchController)
);

/**
 * PUT /api/v1/branches/:id
 * Update branch (ADMIN only)
 */
router.put(
  '/:id',
  authorize('ADMIN'),
  validate(branchIdSchema),
  validate(updateBranchSchema),
  branchController.update.bind(branchController)
);

/**
 * DELETE /api/v1/branches/:id
 * Delete branch (ADMIN only)
 */
router.delete(
  '/:id',
  authorize('ADMIN'),
  validate(branchIdSchema),
  branchController.delete.bind(branchController)
);

export default router;
