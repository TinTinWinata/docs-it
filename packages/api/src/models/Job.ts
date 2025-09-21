import mongoose, { Schema, Document } from 'mongoose';

export interface IJob extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: 'document_processing' | 'screenshot_upload' | 'subscription_sync' | 'cleanup';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  payload: Record<string, any>;
  result?: Record<string, any>;
  error?: string;
  retryCount: number;
  maxRetries: number;
  scheduledAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    type: {
      type: String,
      enum: ['document_processing', 'screenshot_upload', 'subscription_sync', 'cleanup'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    payload: {
      type: Schema.Types.Mixed,
      required: true
    },
    result: {
      type: Schema.Types.Mixed
    },
    error: {
      type: String,
      trim: true
    },
    retryCount: {
      type: Number,
      default: 0,
      min: 0
    },
    maxRetries: {
      type: Number,
      default: 3,
      min: 0
    },
    scheduledAt: {
      type: Date
    },
    startedAt: {
      type: Date
    },
    completedAt: {
      type: Date
    }
  },
  {
    timestamps: true,
    collection: 'jobs'
  }
);

// Index for pending jobs lookup
jobSchema.index({ status: 1, priority: -1, scheduledAt: 1 });

// Index for user jobs lookup
jobSchema.index({ userId: 1, createdAt: -1 });

// Index for job type filtering
jobSchema.index({ type: 1, status: 1 });

// Index for scheduled jobs
jobSchema.index({ scheduledAt: 1, status: 1 });

// Index for retry logic
jobSchema.index({ status: 1, retryCount: 1 });

// TTL index for completed jobs (auto-delete after 30 days)
jobSchema.index({ completedAt: 1 }, {
  expireAfterSeconds: 30 * 24 * 60 * 60,
  partialFilterExpression: { status: 'completed' }
});

export const Job = mongoose.model<IJob>('Job', jobSchema);