import { Router } from 'express';
import {
  AppointmentController,
  createAppointmentSchema,
  updateAppointmentSchema,
  appointmentIdSchema,
} from '../controllers/appointment.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
const appointmentController = new AppointmentController();

/**
 * All appointment routes require authentication
 */
router.use(authenticate);

/**
 * GET /api/v1/appointments
 * Get all appointments with filters
 */
router.get('/', appointmentController.getAll.bind(appointmentController));

/**
 * GET /api/v1/appointments/:id
 * Get appointment by ID
 */
router.get(
  '/:id',
  validate(appointmentIdSchema),
  appointmentController.getById.bind(appointmentController)
);

/**
 * POST /api/v1/appointments
 * Create new appointment
 */
router.post(
  '/',
  validate(createAppointmentSchema),
  appointmentController.create.bind(appointmentController)
);

/**
 * PUT /api/v1/appointments/:id
 * Update appointment
 */
router.put(
  '/:id',
  validate(appointmentIdSchema),
  validate(updateAppointmentSchema),
  appointmentController.update.bind(appointmentController)
);

/**
 * POST /api/v1/appointments/:id/cancel
 * Cancel appointment
 */
router.post(
  '/:id/cancel',
  validate(appointmentIdSchema),
  appointmentController.cancel.bind(appointmentController)
);

/**
 * DELETE /api/v1/appointments/:id
 * Delete appointment (ADMIN only)
 */
router.delete(
  '/:id',
  authorize('ADMIN'),
  validate(appointmentIdSchema),
  appointmentController.delete.bind(appointmentController)
);

export default router;
