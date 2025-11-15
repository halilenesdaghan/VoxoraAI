import { Router } from 'express';
import {
  CarController,
  createCarSchema,
  updateCarSchema,
  carIdSchema,
} from '../controllers/car.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
const carController = new CarController();

/**
 * Public routes (no auth required)
 */

/**
 * GET /api/v1/cars/search
 * Search cars by query
 */
router.get('/search', carController.search.bind(carController));

/**
 * GET /api/v1/cars
 * Get all cars with filters
 */
router.get('/', carController.getAll.bind(carController));

/**
 * GET /api/v1/cars/:id
 * Get car by ID
 */
router.get('/:id', validate(carIdSchema), carController.getById.bind(carController));

/**
 * Protected routes (require authentication)
 */
router.use(authenticate);

/**
 * POST /api/v1/cars
 * Create new car offer (ADMIN/OPERATOR)
 */
router.post(
  '/',
  authorize('ADMIN', 'OPERATOR'),
  validate(createCarSchema),
  carController.create.bind(carController)
);

/**
 * PUT /api/v1/cars/:id
 * Update car offer (ADMIN/OPERATOR)
 */
router.put(
  '/:id',
  authorize('ADMIN', 'OPERATOR'),
  validate(carIdSchema),
  validate(updateCarSchema),
  carController.update.bind(carController)
);

/**
 * DELETE /api/v1/cars/:id
 * Delete car offer (ADMIN only)
 */
router.delete(
  '/:id',
  authorize('ADMIN'),
  validate(carIdSchema),
  carController.delete.bind(carController)
);

export default router;
