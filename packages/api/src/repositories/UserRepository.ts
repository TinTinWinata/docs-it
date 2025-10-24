import { User, IUser } from '../models/User';
import { CreateUserRequest, PaginationOptions, PaginatedResponse, UpdateUserProfileRequest } from '../types';
import { Types } from 'mongoose';
import crypto from 'crypto';

export class UserRepository {
  async create(userData: CreateUserRequest): Promise<IUser> {
    const user = new User({
      email: userData.email,
      passwordHash: userData.password,
      profile: userData.profile,
      subscription: {
        plan: userData.plan || 'free',
        status: 'active'
      }
    });
    await user.save();
    return user.toObject() as IUser;
  }

  async findById(id: string | Types.ObjectId): Promise<IUser | null> {
    const user = await User.findById(id).select('-passwordHash');
    return user ? user.toObject() as IUser : null;
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    return user;
  }

  async findByIdWithPassword(id: string | Types.ObjectId): Promise<IUser | null> {
    const user = await User.findById(id);
    return user;
  }

  async findAll(options: PaginationOptions): Promise<PaginatedResponse<IUser>> {
    const { page, limit, sort = 'createdAt', order = 'desc' } = options;
    const skip = (page - 1) * limit;

    const sortObj: any = {};
    sortObj[sort] = order === 'desc' ? -1 : 1;

    const [users, total] = await Promise.all([
      User.find()
        .select('-passwordHash')
        .sort(sortObj)
        .skip(skip)
        .limit(limit),
      User.countDocuments()
    ]);

    const pages = Math.ceil(total / limit);

    return {
      data: users.map(user => user.toObject() as IUser),
      pagination: {
        page,
        limit,
        total,
        pages,
        hasNext: page < pages,
        hasPrev: page > 1
      }
    };
  }

  async update(id: string | Types.ObjectId, updates: Partial<IUser>): Promise<IUser | null> {
    const user = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-passwordHash');
    return user ? user.toObject() as IUser : null;
  }

  async delete(id: string | Types.ObjectId): Promise<boolean> {
    const result = await User.findByIdAndDelete(id);
    return !!result;
  }

  async incrementUsage(userId: string | Types.ObjectId, field: keyof IUser['usage']): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $inc: { [`usage.${field}`]: 1 },
      $set: { updatedAt: new Date() }
    });
  }

  async resetUsage(userId: string | Types.ObjectId): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $set: {
        'usage.currentPeriodUsage': 0,
        'usage.lastResetDate': new Date(),
        updatedAt: new Date()
      }
    });
  }

  async getUsersBySubscriptionPlan(plan: 'free' | 'pro'): Promise<IUser[]> {
    const users = await User.find({ 'subscription.plan': plan }).select('-passwordHash');
    return users.map(user => user.toObject() as IUser);
  }

  async getUsersWithExpiringSubscriptions(daysUntilExpiry: number): Promise<IUser[]> {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysUntilExpiry);

    const users = await User.find({
      'subscription.status': 'active',
      'subscription.currentPeriodEnd': { $lte: expiryDate }
    }).select('-passwordHash');
    return users.map(user => user.toObject() as IUser);
  }

  async updateSubscription(
    userId: string | Types.ObjectId,
    subscriptionData: Partial<IUser['subscription']>
  ): Promise<IUser | null> {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          subscription: subscriptionData,
          updatedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    ).select('-passwordHash');
    return user ? user.toObject() as IUser : null;
  }

  async updateProfile(
    userId: string | Types.ObjectId,
    profileData: UpdateUserProfileRequest
  ): Promise<IUser | null> {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          profile: profileData,
          updatedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    ).select('-passwordHash');
    return user ? user.toObject() as IUser : null;
  }

  async updateSettings(
    userId: string | Types.ObjectId,
    settingsData: Partial<IUser['settings']>
  ): Promise<IUser | null> {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          settings: settingsData,
          updatedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    ).select('-passwordHash');
    return user ? user.toObject() as IUser : null;
  }

  async findByVerificationToken(token: string): Promise<IUser | null> {
    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: new Date() }
    });
    return user ? user.toObject() as IUser : null;
  }

  async findByResetPasswordToken(token: string): Promise<IUser | null> {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() }
    });
    return user ? user.toObject() as IUser : null;
  }

  async setVerificationToken(userId: string | Types.ObjectId): Promise<string> {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await User.findByIdAndUpdate(userId, {
      $set: {
        verificationToken: token,
        verificationTokenExpires: expires,
        updatedAt: new Date()
      }
    });

    return token;
  }

  async setResetPasswordToken(userId: string | Types.ObjectId): Promise<string> {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

    await User.findByIdAndUpdate(userId, {
      $set: {
        resetPasswordToken: token,
        resetPasswordExpires: expires,
        updatedAt: new Date()
      }
    });

    return token;
  }

  async verifyEmail(userId: string | Types.ObjectId): Promise<IUser | null> {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          isVerified: true,
          verificationToken: undefined,
          verificationTokenExpires: undefined,
          updatedAt: new Date()
        }
      },
      { new: true }
    ).select('-passwordHash');
    return user ? user.toObject() as IUser : null;
  }

  async resetPassword(userId: string | Types.ObjectId, newPassword: string): Promise<IUser | null> {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          passwordHash: newPassword,
          resetPasswordToken: undefined,
          resetPasswordExpires: undefined,
          tokenVersion: { $inc: 1 },
          updatedAt: new Date()
        }
      },
      { new: true }
    ).select('-passwordHash');
    return user ? user.toObject() as IUser : null;
  }

  async incrementTokenVersion(userId: string | Types.ObjectId): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $inc: { tokenVersion: 1 },
      $set: { updatedAt: new Date() }
    });
  }

  async getUserDocuments(userId: string | Types.ObjectId, options: PaginationOptions): Promise<PaginatedResponse<any>> {
    const { DocumentRepository } = await import('./DocumentRepository');
    const documentRepo = new DocumentRepository();
    return documentRepo.findByUserId(userId, options);
  }

  async getUnverifiedUsers(options: PaginationOptions): Promise<PaginatedResponse<IUser>> {
    const { page, limit, sort = 'createdAt', order = 'desc' } = options;
    const skip = (page - 1) * limit;

    const sortObj: any = {};
    sortObj[sort] = order === 'desc' ? -1 : 1;

    const [users, total] = await Promise.all([
      User.find({ isVerified: false })
        .select('-passwordHash -verificationToken -resetPasswordToken')
        .sort(sortObj)
        .skip(skip)
        .limit(limit),
      User.countDocuments({ isVerified: false })
    ]);

    const pages = Math.ceil(total / limit);

    return {
      data: users.map(user => user.toObject() as IUser),
      pagination: {
        page,
        limit,
        total,
        pages,
        hasNext: page < pages,
        hasPrev: page > 1
      }
    };
  }
}