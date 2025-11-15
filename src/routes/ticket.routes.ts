import { Router } from 'express';
import {
  TicketController,
  createTicketSchema,
  updateTicketSchema,
  ticketIdSchema,
} from '../controllers/ticket.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
const ticketController = new TicketController();

/**
 * All ticket routes require authentication
 */
router.use(authenticate);

/**
 * GET /api/v1/tickets
 * Get all tickets with filters
 */
router.get('/', ticketController.getAll.bind(ticketController));

/**
 * GET /api/v1/tickets/:id
 * Get ticket by ID
 */
router.get(
  '/:id',
  validate(ticketIdSchema),
  ticketController.getById.bind(ticketController)
);

/**
 * POST /api/v1/tickets
 * Create new ticket
 */
router.post('/', validate(createTicketSchema), ticketController.create.bind(ticketController));

/**
 * PUT /api/v1/tickets/:id
 * Update ticket
 */
router.put(
  '/:id',
  validate(ticketIdSchema),
  validate(updateTicketSchema),
  ticketController.update.bind(ticketController)
);

/**
 * DELETE /api/v1/tickets/:id
 * Delete ticket (ADMIN only)
 */
router.delete(
  '/:id',
  authorize('ADMIN'),
  validate(ticketIdSchema),
  ticketController.delete.bind(ticketController)
);

export default router;
