import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories';
import {
  CreateUserRequest,
  LoginRequest,
  TokenPayload,
  RefreshTokenPayload,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
  ChangePasswordRequest
} from '../types';
import { config } from '../config';

export class AuthService {
  private userRepo: UserRepository;

  constructor() {
    this.userRepo = new UserRepository();
  }

  async register(userData: CreateUserRequest): Promise<{ user: any; accessToken: string; refreshToken: string }> {
    // Check if user already exists
    const existingUser = await this.userRepo.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Create new user
    const user = await this.userRepo.create(userData);

    // Generate verification token
    const verificationToken = await this.userRepo.setVerificationToken(user._id);

    // In a real implementation, you would send an email here
    console.log(`Verification token for ${user.email}: ${verificationToken}`);

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        profile: user.profile,
        subscription: user.subscription,
        usage: user.usage,
        settings: user.settings,
        isVerified: user.isVerified,
        createdAt: user.createdAt
      },
      accessToken,
      refreshToken
    };
  }

  async login(credentials: LoginRequest): Promise<{ user: any; accessToken: string; refreshToken: string }> {
    // Find user by email
    const user = await this.userRepo.findByEmail(credentials.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check password
    const isPasswordValid = await user.comparePassword(credentials.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Check subscription status
    if (user.subscription.status !== 'active') {
      throw new Error('Account is not active');
    }

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        profile: user.profile,
        subscription: user.subscription,
        usage: user.usage,
        settings: user.settings,
        isVerified: user.isVerified,
        createdAt: user.createdAt
      },
      accessToken,
      refreshToken
    };
  }

  
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    // Find user with password
    const user = await this.userRepo.findByIdWithPassword(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Update password
    user.passwordHash = newPassword;
    await user.save();
  }

  async logout(userId: string): Promise<void> {
    // Invalidate refresh token by updating user's token version
    await this.userRepo.incrementTokenVersion(userId);
  }

  async forgotPassword(request: ForgotPasswordRequest): Promise<{ message: string }> {
    const user = await this.userRepo.findByEmail(request.email);
    if (!user) {
      // Don't reveal if user exists or not
      return { message: 'If an account exists with this email, a password reset link has been sent.' };
    }

    // Generate reset token
    const resetToken = await this.userRepo.setResetPasswordToken(user._id);

    // In a real implementation, you would send an email here
    // For now, we'll just return success
    console.log(`Password reset token for ${user.email}: ${resetToken}`);

    return { message: 'If an account exists with this email, a password reset link has been sent.' };
  }

  async resetPassword(request: ResetPasswordRequest): Promise<{ message: string }> {
    // Find user by reset token
    const user = await this.userRepo.findByResetPasswordToken(request.token);
    if (!user) {
      throw new Error('Invalid or expired reset token');
    }

    // Reset password
    await this.userRepo.resetPassword(user._id, request.newPassword);

    return { message: 'Password has been reset successfully' };
  }

  async verifyEmail(request: VerifyEmailRequest): Promise<{ message: string; user?: any }> {
    // Find user by verification token
    const user = await this.userRepo.findByVerificationToken(request.token);
    if (!user) {
      throw new Error('Invalid or expired verification token');
    }

    // Verify email
    const verifiedUser = await this.userRepo.verifyEmail(user._id);

    return {
      message: 'Email verified successfully',
      user: {
        id: verifiedUser?._id.toString(),
        email: verifiedUser?.email,
        isVerified: verifiedUser?.isVerified
      }
    };
  }

  async resendVerificationEmail(email: string): Promise<{ message: string }> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      // Don't reveal if user exists or not
      return { message: 'If an account exists with this email, a verification link has been sent.' };
    }

    if (user.isVerified) {
      return { message: 'Email is already verified' };
    }

    // Generate new verification token
    const verificationToken = await this.userRepo.setVerificationToken(user._id);

    // In a real implementation, you would send an email here
    console.log(`Verification token for ${user.email}: ${verificationToken}`);

    return { message: 'If an account exists with this email, a verification link has been sent.' };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken?: string }> {
    try {
      const decoded = jwt.verify(refreshToken, config.jwt.secret) as RefreshTokenPayload;

      // Find user
      const user = await this.userRepo.findByIdWithPassword(decoded.userId);
      if (!user) {
        throw new Error('Invalid refresh token');
      }

      // Check token version for session invalidation
      if (user.tokenVersion !== decoded.tokenVersion) {
        throw new Error('Invalid refresh token');
      }

      // Generate new access token
      const newAccessToken = this.generateAccessToken(user);

      // Generate new refresh token for rotation
      const newRefreshToken = await this.generateRefreshToken(user);

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  private generateAccessToken(user: any): string {
    const payload: TokenPayload = {
      userId: user._id.toString(),
      email: user.email,
      subscription: user.subscription,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + this.parseExpiry(config.jwt.expiresIn)
    };

    return jwt.sign(payload, config.jwt.secret);
  }

  private async generateRefreshToken(user: any): Promise<string> {
    const payload: RefreshTokenPayload = {
      userId: user._id.toString(),
      tokenVersion: 1 // This should be stored in the user model for rotation
    };

    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.refreshExpiresIn
    } as jwt.SignOptions);
  }

  private parseExpiry(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) {
      return 3600; // Default to 1 hour
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 3600;
      case 'd': return value * 86400;
      default: return 3600;
    }
  }
}