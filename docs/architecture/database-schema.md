# Database Schema

## MongoDB Schema Design

```javascript
// User Collection
{
  _id: ObjectId,
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  profile: {
    firstName: String,
    lastName: String,
    avatar: String
  },
  subscription: {
    plan: { type: String, enum: ['free', 'pro'], default: 'free' },
    status: { type: String, enum: ['active', 'cancelled', 'expired'], default: 'active' },
    billingCycle: { type: String, enum: ['monthly', 'annual'] },
    currentPeriodStart: Date,
    currentPeriodEnd: Date,
    stripeCustomerId: String,
    stripeSubscriptionId: String
  },
  usage: {
    documentsCreated: { type: Number, default: 0 },
    currentPeriodUsage: { type: Number, default: 0 },
    lastResetDate: { type: Date, default: Date.now }
  },
  settings: {
    notifications: { type: Boolean, default: true },
    emailPreferences: {
      newsletter: Boolean,
      updates: Boolean,
      marketing: Boolean
    }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}

// Document Collection
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: String,
  status: { type: String, enum: ['draft', 'processing', 'ready', 'failed'], default: 'draft' },
  steps: [{
    _id: ObjectId,
    sequence: Number,
    action: String,
    elementSelector: String,
    description: String,
    timestamp: Date,
    screenshotId: ObjectId
  }],
  screenshots: [{
    _id: ObjectId,
    s3Key: String,
    url: String,
    width: Number,
    height: Number,
    filename: String,
    mimeType: String,
    size: Number,
    annotations: [{
      type: { type: String, enum: ['arrow', 'box', 'text', 'highlight'] },
      x: Number,
      y: Number,
      width: Number,
      height: Number,
      text: String,
      color: String
    }]
  }],
  exports: [{
    format: { type: String, enum: ['pdf', 'docx', 'html'] },
    url: String,
    s3Key: String,
    size: Number,
    createdAt: Date
  }],
  metadata: {
    browser: String,
    browserVersion: String,
    os: String,
    recordingDuration: Number,
    totalSteps: Number,
    totalScreenshots: Number
  },
  tags: [String],
  template: String,
  customStyling: {
    colors: Object,
    fonts: Object,
    layout: String
  },
  shareSettings: {
    isPublic: { type: Boolean, default: false },
    password: String,
    expiresAt: Date,
    allowDownload: { type: Boolean, default: true }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}

// Job Collection (for background processing)
{
  _id: ObjectId,
  type: { type: String, enum: ['document_generation', 'pdf_export', 'docx_export', 'image_optimization'] },
  status: { type: String, enum: ['queued', 'processing', 'completed', 'failed'], default: 'queued' },
  userId: { type: ObjectId, ref: 'User' },
  documentId: { type: ObjectId, ref: 'Document' },
  payload: Object,
  result: Object,
  error: String,
  attempts: { type: Number, default: 0 },
  maxAttempts: { type: Number, default: 3 },
  priority: { type: Number, default: 0 },
  scheduledAt: { type: Date, default: Date.now },
  startedAt: Date,
  completedAt: Date,
  createdAt: { type: Date, default: Date.now }
}

// Indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ 'subscription.stripeCustomerId': 1 })
db.users.createIndex({ 'subscription.stripeSubscriptionId': 1 })

db.documents.createIndex({ userId: 1, createdAt: -1 })
db.documents.createIndex({ userId: 1, status: 1 })
db.documents.createIndex({ 'shareSettings.isPublic': 1 })

db.jobs.createIndex({ status: 1, scheduledAt: 1 })
db.jobs.createIndex({ userId: 1, type: 1 })
db.jobs.createIndex({ documentId: 1 })
```
