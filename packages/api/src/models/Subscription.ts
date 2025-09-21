import mongoose, { Schema, Document } from 'mongoose';

export interface ISubscription extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  plan: 'free' | 'pro';
  status: 'active' | 'cancelled' | 'expired';
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    plan: {
      type: String,
      enum: ['free', 'pro'],
      required: true
    },
    status: {
      type: String,
      enum: ['active', 'cancelled', 'expired'],
      required: true
    },
    stripeCustomerId: {
      type: String,
      required: true,
      trim: true
    },
    stripeSubscriptionId: {
      type: String,
      required: true,
      trim: true
    },
    currentPeriodStart: {
      type: Date,
      required: true
    },
    currentPeriodEnd: {
      type: Date,
      required: true
    },
    cancelAtPeriodEnd: {
      type: Boolean,
      default: false
    },
    metadata: {
      type: Schema.Types.Mixed
    }
  },
  {
    timestamps: true,
    collection: 'subscriptions'
  }
);

// Index for user subscription lookup
subscriptionSchema.index({ userId: 1 }, { unique: true });

// Index for stripe customer lookup
subscriptionSchema.index({ stripeCustomerId: 1 });

// Index for status and period queries
subscriptionSchema.index({ status: 1, currentPeriodEnd: 1 });

// Index for finding expiring subscriptions
subscriptionSchema.index({ status: 1, currentPeriodEnd: 1 });

export const Subscription = mongoose.model<ISubscription>('Subscription', subscriptionSchema);