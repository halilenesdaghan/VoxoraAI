import { Router } from 'express';
import { AuthController, loginSchema, registerSchema } from '../controllers/auth.controller';
import { validate } from '../middleware/validate';

const router = Router();
const authController = new AuthController();

/**
 * POST /api/v1/auth/login
 * Login user and get JWT token
 */
router.post('/login', validate(loginSchema), authController.login.bind(authController));

/**
 * POST /api/v1/auth/register
 * Register a new user (requires existing tenant)
 */
router.post('/register', validate(registerSchema), authController.register.bind(authController));

export default router;
