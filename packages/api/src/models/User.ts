import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string;
  profile: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  subscription: {
    plan: 'free' | 'pro';
    status: 'active' | 'cancelled' | 'expired';
    billingCycle?: 'monthly' | 'annual';
    currentPeriodStart?: Date;
    currentPeriodEnd?: Date;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
  };
  usage: {
    documentsCreated: number;
    currentPeriodUsage: number;
    lastResetDate: Date;
  };
  settings: {
    notifications: boolean;
    emailPreferences: {
      newsletter: boolean;
      updates: boolean;
      marketing: boolean;
    };
  };
  isVerified: boolean;
  verificationToken?: string;
  verificationTokenExpires?: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    profile: {
      firstName: {
        type: String,
        trim: true,
        maxlength: 50
      },
      lastName: {
        type: String,
        trim: true,
        maxlength: 50
      },
      avatar: {
        type: String,
        trim: true
      }
    },
    subscription: {
      plan: {
        type: String,
        enum: ['free', 'pro'],
        default: 'free'
      },
      status: {
        type: String,
        enum: ['active', 'cancelled', 'expired'],
        default: 'active'
      },
      billingCycle: {
        type: String,
        enum: ['monthly', 'annual']
      },
      currentPeriodStart: {
        type: Date
      },
      currentPeriodEnd: {
        type: Date
      },
      stripeCustomerId: {
        type: String,
        sparse: true
      },
      stripeSubscriptionId: {
        type: String,
        sparse: true
      }
    },
    usage: {
      documentsCreated: {
        type: Number,
        default: 0,
        min: 0
      },
      currentPeriodUsage: {
        type: Number,
        default: 0,
        min: 0
      },
      lastResetDate: {
        type: Date,
        default: Date.now
      }
    },
    settings: {
      notifications: {
        type: Boolean,
        default: true
      },
      emailPreferences: {
        newsletter: {
          type: Boolean,
          default: false
        },
        updates: {
          type: Boolean,
          default: true
        },
        marketing: {
          type: Boolean,
          default: false
        }
      }
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    verificationToken: {
      type: String,
      select: false
    },
    verificationTokenExpires: {
      type: Date,
      select: false
    },
    resetPasswordToken: {
      type: String,
      select: false
    },
    resetPasswordExpires: {
      type: Date,
      select: false
    },
    tokenVersion: {
      type: Number,
      default: 0,
      select: false
    }
  },
  {
    timestamps: true,
    collection: 'users'
  }
);

// Index for email lookup
userSchema.index({ email: 1 });

// Index for subscription queries
userSchema.index({ 'subscription.plan': 1, 'subscription.status': 1 });

// Index for verification tokens
userSchema.index({ verificationToken: 1 });

// Index for password reset tokens
userSchema.index({ resetPasswordToken: 1 });

// Index for user status
userSchema.index({ isVerified: 1 });

// TTL index for expired verification tokens
userSchema.index({ verificationTokenExpires: 1 }, {
  expireAfterSeconds: 0,
  sparse: true
});

// TTL index for expired reset tokens
userSchema.index({ resetPasswordExpires: 1 }, {
  expireAfterSeconds: 0,
  sparse: true
});

// Password comparison method
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('passwordHash')) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

export const User = mongoose.model<IUser>('User', userSchema);