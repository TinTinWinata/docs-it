import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

export interface IStep extends MongooseDocument {
  _id: mongoose.Types.ObjectId;
  sequence: number;
  action: string;
  elementSelector?: string;
  description: string;
  timestamp: Date;
  screenshotId?: mongoose.Types.ObjectId;
}

export interface IScreenshot extends MongooseDocument {
  _id: mongoose.Types.ObjectId;
  s3Key: string;
  url?: string;
  width: number;
  height: number;
  filename: string;
  mimeType: string;
  size: number;
}

export interface IDocument extends MongooseDocument {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  status: 'draft' | 'processing' | 'ready' | 'failed';
  steps: IStep[];
  screenshots: IScreenshot[];
  createdAt: Date;
  updatedAt: Date;
}

const stepSchema = new Schema<IStep>({
  sequence: {
    type: Number,
    required: true,
    min: 1
  },
  action: {
    type: String,
    required: true,
    trim: true
  },
  elementSelector: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  screenshotId: {
    type: Schema.Types.ObjectId,
    ref: 'Screenshot',
    sparse: true
  }
});

const screenshotSchema = new Schema<IScreenshot>({
  s3Key: {
    type: String,
    required: true,
    trim: true
  },
  url: {
    type: String,
    trim: true
  },
  width: {
    type: Number,
    required: true,
    min: 1
  },
  height: {
    type: Number,
    required: true,
    min: 1
  },
  filename: {
    type: String,
    required: true,
    trim: true
  },
  mimeType: {
    type: String,
    required: true,
    trim: true
  },
  size: {
    type: Number,
    required: true,
    min: 0
  }
});

const documentModelSchema = new Schema<IDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    status: {
      type: String,
      enum: ['draft', 'processing', 'ready', 'failed'],
      default: 'draft'
    },
    steps: [stepSchema],
    screenshots: [screenshotSchema]
  },
  {
    timestamps: true,
    collection: 'documents'
  }
);

// Index for user documents lookup
documentModelSchema.index({ userId: 1, createdAt: -1 });

// Index for status filtering
documentModelSchema.index({ userId: 1, status: 1 });

// Index for title search
documentModelSchema.index({ userId: 1, title: 'text' });

// Cascade delete when user is deleted
documentModelSchema.pre('remove', async (next) => {
  // Additional cleanup logic can be added here
  next();
});

export const Document = mongoose.model<IDocument>('Document', documentModelSchema);