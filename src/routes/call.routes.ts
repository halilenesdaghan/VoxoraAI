import { Router } from 'express';
import {
  CallController,
  startCallSchema,
  processMessageSchema,
  endCallSchema,
  transferCallSchema,
  createCallbackSchema,
  callIdSchema,
} from '../controllers/call.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
const callController = new CallController();

/**
 * Most call routes require authentication
 * Except for starting a call (external telephony system can call this)
 */

/**
 * POST /api/v1/calls/start
 * Start a new call
 */
router.post('/start', validate(startCallSchema), callController.startCall.bind(callController));

/**
 * POST /api/v1/calls/message
 * Process customer message during call
 */
router.post(
  '/message',
  validate(processMessageSchema),
  callController.processMessage.bind(callController)
);

/**
 * POST /api/v1/calls/end
 * End an active call
 */
router.post('/end', validate(endCallSchema), callController.endCall.bind(callController));

/**
 * POST /api/v1/calls/transfer
 * Transfer call to human operator
 */
router.post(
  '/transfer',
  validate(transferCallSchema),
  callController.transferCall.bind(callController)
);

/**
 * POST /api/v1/callbacks
 * Create callback request (off-hours)
 */
router.post(
  '/callbacks',
  validate(createCallbackSchema),
  callController.createCallback.bind(callController)
);

/**
 * Protected routes (require authentication)
 */
router.use(authenticate);

/**
 * GET /api/v1/calls
 * Get all calls with filters
 */
router.get('/', callController.getCalls.bind(callController));

/**
 * GET /api/v1/calls/:id
 * Get call details by ID
 */
router.get('/:id', validate(callIdSchema), callController.getCallById.bind(callController));

/**
 * GET /api/v1/calls/:id/transcript
 * Get call transcript
 */
router.get(
  '/:id/transcript',
  validate(callIdSchema),
  callController.getCallTranscript.bind(callController)
);

export default router;
