import { Router } from 'express';
import Joi from 'joi';
import { AuthService } from '../services/AuthService';
import { asyncHandler, validate, authenticateToken } from '../middleware';
import {
  CreateUserRequest,
  LoginRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
  AuthenticatedRequest
} from '../types';

const router: Router = Router();
const authService = new AuthService();

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d@$!%*?&]{8,}$')).required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    })
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required()
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d@$!%*?&]{8,}$')).required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    })
});

const verifyEmailSchema = Joi.object({
  token: Joi.string().required()
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d@$!%*?&]{8,}$')).required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    })
});

// Register endpoint
router.post('/register', validate(registerSchema), asyncHandler(async (req: any, res: any) => {
  const userData: CreateUserRequest = req.body;

  const result = await authService.register(userData);

  res.status(201).json({
    success: true,
    data: result,
    message: 'User registered successfully',
    timestamp: new Date()
  });
}));

// Login endpoint
router.post('/login', validate(loginSchema), asyncHandler(async (req: any, res: any) => {
  const credentials: LoginRequest = req.body;

  const result = await authService.login(credentials);

  res.json({
    success: true,
    data: result,
    message: 'Login successful',
    timestamp: new Date()
  });
}));

// Refresh token endpoint
router.post('/refresh', validate(refreshTokenSchema), asyncHandler(async (req: any, res: any) => {
  const { refreshToken } = req.body;

  const result = await authService.refreshToken(refreshToken);

  res.json({
    success: true,
    data: result,
    message: 'Token refreshed successfully',
    timestamp: new Date()
  });
}));

// Logout endpoint
router.post('/logout', authenticateToken, asyncHandler(async (req: any, res: any) => {
  await authService.logout((req as AuthenticatedRequest).user.id);
  res.json({
    success: true,
    message: 'Logout successful',
    timestamp: new Date()
  });
}));

// Forgot password endpoint
router.post('/forgot-password', validate(forgotPasswordSchema), asyncHandler(async (req: any, res: any) => {
  const requestData: ForgotPasswordRequest = req.body;
  const result = await authService.forgotPassword(requestData);

  res.json({
    success: true,
    data: result,
    message: 'Password reset request processed',
    timestamp: new Date()
  });
}));

// Reset password endpoint
router.post('/reset-password', validate(resetPasswordSchema), asyncHandler(async (req: any, res: any) => {
  const requestData: ResetPasswordRequest = req.body;
  const result = await authService.resetPassword(requestData);

  res.json({
    success: true,
    data: result,
    message: 'Password reset successful',
    timestamp: new Date()
  });
}));

// Verify email endpoint
router.post('/verify-email', validate(verifyEmailSchema), asyncHandler(async (req: any, res: any) => {
  const requestData: VerifyEmailRequest = req.body;
  const result = await authService.verifyEmail(requestData);

  res.json({
    success: true,
    data: result,
    message: 'Email verification successful',
    timestamp: new Date()
  });
}));

// Resend verification email endpoint
router.post('/resend-verification', validate(forgotPasswordSchema), asyncHandler(async (req: any, res: any) => {
  const { email } = req.body;
  const result = await authService.resendVerificationEmail(email);

  res.json({
    success: true,
    data: result,
    message: 'Verification email resent',
    timestamp: new Date()
  });
}));

export default router;