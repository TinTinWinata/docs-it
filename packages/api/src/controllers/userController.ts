import { Router } from 'express';
import { UserRepository } from '../repositories';
import { AuthService } from '../services/AuthService';
import { authenticateToken, asyncHandler, validate } from '../middleware';
import { AuthenticatedRequest, UpdateUserProfileRequest, UpdateUserSettingsRequest, ChangePasswordRequest, DashboardData, PaginationOptions } from '../types';
import Joi from 'joi';

const router: Router = Router();
const userRepo = new UserRepository();
const authService = new AuthService();

// Validation schemas
const updateProfileSchema = Joi.object({
  firstName: Joi.string().trim().max(50).optional(),
  lastName: Joi.string().trim().max(50).optional(),
  avatar: Joi.string().uri().optional()
});

const updateSettingsSchema = Joi.object({
  notifications: Joi.boolean().optional(),
  emailPreferences: Joi.object({
    newsletter: Joi.boolean().optional(),
    updates: Joi.boolean().optional(),
    marketing: Joi.boolean().optional()
  }).optional()
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d@$!%*?&]{8,}$')).required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    })
});

// Get current user profile
router.get('/me', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const user = await userRepo.findById(req.user.id);

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
      timestamp: new Date()
    });
    return;
  }

  res.json({
    success: true,
    data: {
      id: user._id.toString(),
      email: user.email,
      profile: user.profile,
      subscription: user.subscription,
      usage: user.usage,
      settings: user.settings,
      isVerified: user.isVerified,
      createdAt: user.createdAt
    },
    timestamp: new Date()
  });
}));

// Get user subscription
router.get('/me/subscription', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const user = await userRepo.findById(req.user.id);

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
      timestamp: new Date()
    });
    return;
  }

  res.json({
    success: true,
    data: user.subscription,
    timestamp: new Date()
  });
}));

// Get user usage statistics
router.get('/me/usage', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const user = await userRepo.findById(req.user.id);

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
      timestamp: new Date()
    });
    return;
  }

  res.json({
    success: true,
    data: user.usage,
    timestamp: new Date()
  });
}));

// Update user profile
router.put('/me', authenticateToken, validate(updateProfileSchema), asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const profileData: UpdateUserProfileRequest = req.body;
  const user = await userRepo.updateProfile(req.user.id, profileData);

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
      timestamp: new Date()
    });
    return;
  }

  res.json({
    success: true,
    data: {
      id: user._id.toString(),
      email: user.email,
      profile: user.profile,
      subscription: user.subscription,
      usage: user.usage,
      settings: user.settings,
      isVerified: user.isVerified,
      createdAt: user.createdAt
    },
    message: 'Profile updated successfully',
    timestamp: new Date()
  });
}));

// Update user settings
router.put('/me/settings', authenticateToken, validate(updateSettingsSchema), asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const settingsData: UpdateUserSettingsRequest = req.body;
  const user = await userRepo.updateSettings(req.user.id, settingsData);

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
      timestamp: new Date()
    });
    return;
  }

  res.json({
    success: true,
    data: user.settings,
    message: 'Settings updated successfully',
    timestamp: new Date()
  });
}));

// Change password
router.put('/me/password', authenticateToken, validate(changePasswordSchema), asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const passwordData: ChangePasswordRequest = req.body;
  await authService.changePassword(req.user.id, passwordData.currentPassword, passwordData.newPassword);

  res.json({
    success: true,
    message: 'Password changed successfully',
    timestamp: new Date()
  });
}));

// Get user dashboard
router.get('/me/dashboard', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const user = await userRepo.findById(req.user.id);
  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
      timestamp: new Date()
    });
    return;
  }

  // Get user documents
  const documentsResult = await userRepo.getUserDocuments(req.user.id, { page: 1, limit: 10 });

  const dashboardData: DashboardData = {
    totalDocuments: user.usage.documentsCreated,
    recentDocuments: documentsResult.data,
    usageStats: {
      currentPeriodUsage: user.usage.currentPeriodUsage,
      documentsCreated: user.usage.documentsCreated,
      lastResetDate: user.usage.lastResetDate
    },
    subscriptionInfo: {
      plan: user.subscription.plan,
      status: user.subscription.status,
      currentPeriodEnd: user.subscription.currentPeriodEnd
    }
  };

  res.json({
    success: true,
    data: dashboardData,
    timestamp: new Date()
  });
}));

// Get user documents with pagination
router.get('/me/documents', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: any ) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const result = await userRepo.getUserDocuments(req.user.id, { page, limit });

  res.json({
    success: true,
    data: result,
    timestamp: new Date()
  });
}));

export default router;