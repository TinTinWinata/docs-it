# Data Models

## User

**Purpose:** Represents user accounts, authentication, and subscription information

**Key Attributes:**
- id: ObjectId - Unique user identifier
- email: string - User email address (unique)
- passwordHash: string - Encrypted password
- subscription: Subscription - Subscription plan and status
- usage: Usage - Document creation usage tracking
- createdAt: Date - Account creation timestamp
- updatedAt: Date - Last update timestamp

**Relationships:**
- Has many Documents
- Has one Subscription
- Has one Usage

## Document

**Purpose:** Stores generated documentation with steps, screenshots, and metadata

**Key Attributes:**
- id: ObjectId - Unique document identifier
- userId: ObjectId - Owner reference
- title: string - Document title
- steps: Step[] - Array of documentation steps
- screenshots: Screenshot[] - Array of screenshots
- metadata: DocumentMetadata - Document metadata
- exportFormats: ExportFormat[] - Available export formats
- createdAt: Date - Creation timestamp
- updatedAt: Date - Last update timestamp

**Relationships:**
- Belongs to User
- Has many Steps
- Has many Screenshots

## Step

**Purpose:** Represents individual steps in documentation

**Key Attributes:**
- id: ObjectId - Unique step identifier
- documentId: ObjectId - Parent document reference
- sequence: number - Step order
- action: string - Action description
- elementSelector: string - DOM element selector
- screenshotId: ObjectId - Associated screenshot
- description: string - Step description
- timestamp: Date - When action occurred

**Relationships:**
- Belongs to Document
- Has one Screenshot

## Screenshot

**Purpose:** Stores screenshot information and S3 references

**Key Attributes:**
- id: ObjectId - Unique screenshot identifier
- documentId: ObjectId - Parent document reference
- s3Key: string - S3 storage key
- url: string - Public URL
- width: number - Image width
- height: number - Image height
- filename: string - Original filename
- mimeType: string - MIME type
- size: number - File size in bytes
- annotations: Annotation[] - Optional annotations

**Relationships:**
- Belongs to Document
- Referenced by Step

## Subscription

**Purpose:** Manages user subscription information

**Key Attributes:**
- id: ObjectId - Unique subscription identifier
- userId: ObjectId - User reference
- plan: string - Plan type (free/pro)
- status: string - Subscription status
- billingCycle: string - Monthly/annual
- currentPeriodStart: Date - Current billing period start
- currentPeriodEnd: Date - Current billing period end
- stripeCustomerId: string - Stripe customer ID
- stripeSubscriptionId: string - Stripe subscription ID
- createdAt: Date - Creation timestamp
- updatedAt: Date - Last update timestamp

**Relationships:**
- Belongs to User

## Usage

**Purpose:** Tracks user usage for freemium model

**Key Attributes:**
- id: ObjectId - Unique usage identifier
- userId: ObjectId - User reference
- documentsCreated: number - Total documents created
- currentPeriodUsage: number - Current billing period usage
- lastResetDate: Date - Last usage reset date
- createdAt: Date - Creation timestamp
- updatedAt: Date - Last update timestamp

**Relationships:**
- Belongs to User
