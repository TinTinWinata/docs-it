# docs-it Architecture Document

## Introduction

This document outlines the overall project architecture for docs-it, including backend systems, shared services, and non-UI specific concerns. Its primary goal is to serve as the guiding architectural blueprint for AI-driven development, ensuring consistency and adherence to chosen patterns and technologies.

**Relationship to Frontend Architecture:**
This project includes a Chrome extension and web dashboard UI components. A separate Frontend Architecture Document will detail the frontend-specific design and MUST be used in conjunction with this document. Core technology stack choices documented herein are definitive for the entire project, including any frontend components.

### Starter Template or Existing Project

N/A - This is a greenfield project without a specific starter template.

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|---------|
| 2025-09-21 | v1.0 | Initial architecture document creation | Architect Agent |

## High Level Architecture

### Technical Summary

docs-it employs a hybrid microservices architecture with event-driven communication patterns, designed to handle browser-based documentation recording, processing, and delivery. The system combines a Chrome extension (Manifest V3) for user interaction capture with a scalable backend built on Node.js, MongoDB for document storage, and RabbitMQ for asynchronous processing. This architecture supports the core PRD goals of 70% faster documentation creation and "nearly zero friction" user experience by leveraging modern, scalable technologies that handle both real-time recording and background document generation efficiently.

### High Level Overview

1. **Architectural Style:** Hybrid microservices with event-driven communication
2. **Repository Structure:** Monorepo as specified in PRD
3. **Service Architecture:**
   - Chrome extension (content script + service worker)
   - Express.js API gateway
   - Document processing service
   - User management service
   - Background worker services
4. **Primary User Flow:** Browser recording → API processing → Async document generation → Storage → Export
5. **Key Decisions:**
   - MongoDB for flexible document storage matching the data structure
   - RabbitMQ for async document generation and export jobs
   - JWT-based authentication for stateless scaling
   - AWS S3 for scalable file storage

### High Level Project Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        CE[Chrome Extension]
        WD[Web Dashboard]
    end

    subgraph "API Gateway"
        AG[Express.js API Gateway]
    end

    subgraph "Application Services"
        DS[Document Service]
        US[User Service]
        SS[Storage Service]
    end

    subgraph "Async Processing"
        RQ[RabbitMQ]
        WS[Worker Services]
    end

    subgraph "Data Layer"
        MDB[(MongoDB Atlas)]
        S3[(AWS S3)]
        RD[(Redis Cache)]
    end

    subgraph "External Services"
        CS[Chrome Web Store]
        PS[Payment Processor]
    end

    CE --> AG
    WD --> AG
    AG --> DS
    AG --> US
    AG --> SS

    DS --> RQ
    RQ --> WS
    WS --> MDB
    WS --> S3

    US --> MDB
    SS --> S3
    SS --> RD

    AG --> PS

    WD --> CS
    CE --> CS
```

### Architectural and Design Patterns

**Event-Driven Architecture:** Using RabbitMQ for service decoupling and async processing - _Rationale:_ Document generation and export can be time-consuming, async processing prevents API blocking and improves user experience

**Repository Pattern:** Abstract data access logic with Mongoose repositories - _Rationale:_ Enables testing, clean separation of concerns, and future database migration flexibility

**JWT Stateless Authentication:** JWT tokens with refresh mechanism - _Rationale:_ Supports scaling across multiple service instances without session management complexity

**Command Query Responsibility Segregation (CQRS):** Separate read/write models for documents - _Rationale:_ Optimizes performance for document generation (write-heavy) vs viewing (read-heavy) operations

**Saga Pattern:** Document processing as distributed transactions - _Rationale:_ Ensures data consistency across multiple services during document generation workflows

**API Gateway Pattern:** Single entry point for all client requests - _Rationale:_ Centralizes authentication, rate limiting, and routing logic

**Background Worker Pattern:** Separate services for heavy processing - _Rationale:_ Maintains API responsiveness during document generation and export operations

## Tech Stack

### Cloud Infrastructure

- **Provider:** AWS
- **Key Services:** EC2, S3, MongoDB Atlas, Cloudflare, RabbitMQ
- **Deployment Regions:** us-east-1 (primary), with CDN edge locations globally

### Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|------------|---------|---------|-----------|
| **Language** | TypeScript | 5.3.3 | Primary development language | Strong typing, excellent tooling, team expertise |
| **Runtime** | Node.js | 20.11.0 | JavaScript runtime | LTS version, stable performance, wide ecosystem |
| **Framework** | Express.js | 4.19.2 | Backend API framework | Lightweight, mature, good middleware ecosystem |
| **Database** | MongoDB | 6.0+ | Document storage | Perfect match for document-based data structure |
| **ORM** | Mongoose | 8.0.3 | MongoDB object modeling | TypeScript support, validation, schema management |
| **Message Queue** | RabbitMQ | 3.12+ | Async job processing | Reliable message delivery, good documentation |
| **Authentication** | JWT | - | Stateless authentication | Scalable, no session management required |
| **File Storage** | AWS S3 | - | Screenshot and document storage | Scalable, durable, cost-effective |
| **Cache** | Redis | 7.2+ | Session management and caching | Fast in-memory data store |
| **Package Manager** | pnpm | 8.15.0 | Dependency management | Efficient, fast, disk space optimization |
| **Build Tool** | Vite | 5.0.10 | Fast development builds | Optimized for speed, modern tooling |
| **Testing** | Jest | 29.7.0 | Unit testing | Zero-config, good TypeScript support |
| **E2E Testing** | Cypress | 13.6.0 | End-to-end testing | Chrome extension testing support |
| **API Docs** | Swagger/OpenAPI | 3.0.0 | API documentation | Industry standard, interactive docs |
| **Monitoring** | Winston | 3.11.0 | Logging | Structured logging, multiple transports |

## Data Models

### User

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

### Document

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

### Step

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

### Screenshot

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

### Subscription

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

### Usage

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

## Components

### Chrome Extension

**Responsibility:** Browser-based recording, screenshot capture, and user interface

**Key Interfaces:**
- Content script DOM interaction API
- Background service worker API
- Extension side panel UI
- Screenshot capture interface
- Recording control interface

**Dependencies:** None (client-side)

**Technology Stack:** Manifest V3, TypeScript, Chrome Extension APIs

### API Gateway

**Responsibility:** Central request routing, authentication, rate limiting

**Key Interfaces:**
- REST API endpoints (/api/v1/*)
- Authentication middleware
- Rate limiting middleware
- CORS configuration
- Request/response logging

**Dependencies:** User Service, Document Service, Storage Service

**Technology Stack:** Express.js, TypeScript, JWT, Winston

### Document Service

**Responsibility:** Document generation, storage, and management

**Key Interfaces:**
- Document CRUD operations
- Document generation pipeline
- Document template system
- Document search and filtering
- Version management

**Dependencies:** MongoDB, S3, RabbitMQ, User Service

**Technology Stack:** Express.js, Mongoose, AWS SDK, TypeScript

### User Service

**Responsibility:** User authentication, subscription management, and usage tracking

**Key Interfaces:**
- User registration/login
- Subscription management
- Usage tracking and limits
- User profile management
- Authentication endpoints

**Dependencies:** MongoDB, Redis, Payment Processor

**Technology Stack:** Express.js, Mongoose, Redis, JWT, TypeScript

### Storage Service

**Responsibility:** File upload, download, and S3 integration

**Key Interfaces:**
- Screenshot upload/download
- Document export storage
- File management API
- CDN integration

**Dependencies:** AWS S3, Cloudflare, Document Service

**Technology Stack:** AWS SDK, TypeScript, Express.js

### Worker Services

**Responsibility:** Background processing for document generation and exports

**Key Interfaces:**
- RabbitMQ job consumer
- Document generation jobs
- PDF/Word export jobs
- Screenshot optimization jobs
- Email notification jobs (future)

**Dependencies:** RabbitMQ, MongoDB, S3, Document Service

**Technology Stack:** TypeScript, PDF generation libraries, Word libraries

### Component Diagrams

```mermaid
graph TB
    subgraph "Chrome Extension"
        CS[Content Script]
        SW[Service Worker]
        SP[Side Panel UI]
    end

    subgraph "API Gateway"
        Auth[Auth Middleware]
        RL[Rate Limiter]
        Router[API Router]
    end

    subgraph "Services"
        DocSvc[Document Service]
        UserSvc[User Service]
        StorageSvc[Storage Service]
    end

    subgraph "Workers"
        DocGen[Document Generator]
        Export[Export Processor]
        Optimize[Image Optimizer]
    end

    subgraph "Data Stores"
        MongoDB[(MongoDB)]
        S3[(AWS S3)]
        Redis[(Redis)]
        RabbitMQ[(RabbitMQ)]
    end

    CS --> SW
    PU --> SW
    SW --> Router

    Router --> Auth
    Auth --> RL
    RL --> DocSvc
    RL --> UserSvc
    RL --> StorageSvc

    DocSvc --> RabbitMQ
    RabbitMQ --> DocGen
    RabbitMQ --> Export
    RabbitMQ --> Optimize

    DocSvc --> MongoDB
    UserSvc --> MongoDB
    UserSvc --> Redis
    StorageSvc --> S3

    DocGen --> MongoDB
    DocGen --> S3
    Export --> S3
    Optimize --> S3
```

## External APIs

### Chrome Web Store API

- **Purpose:** Extension distribution and updates
- **Documentation:** https://developer.chrome.com/docs/webstore/
- **Base URL(s):** https://www.googleapis.com/chromewebstore/v1.1/
- **Authentication:** OAuth 2.0
- **Rate Limits:** Standard Google API quotas

**Key Endpoints Used:**
- `GET /items/{item_id}` - Extension details
- `POST /items` - Upload new version
- `PUT /items/{item_id}` - Update extension

**Integration Notes:** Limited to extension publishing and management

### Stripe API

- **Purpose:** Payment processing and subscription management
- **Documentation:** https://stripe.com/docs/api
- **Base URL(s):** https://api.stripe.com/v1/
- **Authentication:** API key (Bearer token)
- **Rate Limits:** Standard Stripe rate limits

**Key Endpoints Used:**
- `POST /customers` - Create customer
- `POST /subscriptions` - Create subscription
- `GET /subscriptions/{id}` - Get subscription status
- `POST /checkout/sessions` - Create checkout session
- `POST /invoices` - Create invoice

**Integration Notes:** Webhook integration for real-time subscription updates

### AWS S3 API

- **Purpose:** File storage for screenshots and generated documents
- **Documentation:** https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html
- **Base URL(s):** https://s3.{region}.amazonaws.com/
- **Authentication:** AWS Signature v4
- **Rate Limits:** High volume, service-specific limits

**Key Endpoints Used:**
- `PUT /{bucket}/{key}` - Upload files
- `GET /{bucket}/{key}` - Download files
- `DELETE /{bucket}/{key}` - Delete files
- `POST /{bucket}?delete` - Batch delete

**Integration Notes:** Pre-signed URLs for secure client-side uploads

## Core Workflows

### Document Recording and Generation Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant CE as Chrome Extension
    participant AG as API Gateway
    participant DS as Document Service
    participant RQ as RabbitMQ
    participant WG as Worker Service
    participant DB as MongoDB
    participant S3 as AWS S3

    U->>CE: Start recording
    CE->>CE: Capture user interactions
    CE->>CE: Take screenshots
    CE->>CE: Stop recording

    U->>CE: Generate document
    CE->>AG: POST /api/v1/documents
    AG->>AG: Authenticate user
    AG->>DS: Forward document data
    DS->>DB: Save document metadata
    DS->>S3: Upload screenshots
    DS->>RQ: Queue generation job
    DS-->>AG: Document created
    AG-->>CE: Document ID

    RQ->>WG: Process generation job
    WG->>DB: Load document data
    WG->>S3: Process screenshots
    WG->>WG: Generate document
    WG->>DB: Update document status
    WG->>RQ: Job completed

    U->>CE: View document
    CE->>AG: GET /api/v1/documents/{id}
    AG->>DS: Fetch document
    DS->>DB: Load document
    DS-->>AG: Document data
    AG-->>CE: Document response
    CE-->>U: Display document
```

### Export Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant WD as Web Dashboard
    participant AG as API Gateway
    participant DS as Document Service
    participant RQ as RabbitMQ
    participant WS as Worker Service
    participant S3 as AWS S3

    U->>WD: Request export (PDF/Word)
    WD->>AG: POST /api/v1/documents/{id}/export
    AG->>DS: Create export job
    DS->>RQ: Queue export job
    DS-->>AG: Job queued
    AG-->>WD: Job ID

    RQ->>WS: Process export job
    WS->>DS: Load document data
    WS->>S3: Load screenshots
    WS->>WS: Generate export file
    WS->>S3: Upload export file
    WS->>DS: Update document with export link
    DS->>DB: Save export metadata

    U->>WD: Check export status
    WD->>AG: GET /api/v1/jobs/{jobId}
    AG->>DS: Check job status
    DS-->>AG: Job status
    AG-->>WD: Status response
    WD-->>U: Show status/result
```

## REST API Spec

```yaml
openapi: 3.0.0
info:
  title: docs-it API
  version: 1.0.0
  description: API for docs-it browser documentation automation platform
servers:
  - url: https://api.docs-it.com/v1
    description: Production API
  - url: https://staging-api.docs-it.com/v1
    description: Staging API

paths:
  /auth/register:
    post:
      summary: Register new user
      tags:
        - Authentication
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
                  minLength: 8
      responses:
        '201':
          description: User registered successfully
        '400':
          description: Invalid input
        '409':
          description: User already exists

  /auth/login:
    post:
      summary: User login
      tags:
        - Authentication
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
      responses:
        '200':
          description: Login successful
          content:
            application/json:
              schema:
                type: object
                properties:
                  token:
                    type: string
                  refreshToken:
                    type: string
                  user:
                    $ref: '#/components/schemas/User'
        '401':
          description: Invalid credentials

  /documents:
    post:
      summary: Create new document
      tags:
        - Documents
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                title:
                  type: string
                steps:
                  type: array
                  items:
                    $ref: '#/components/schemas/Step'
                screenshots:
                  type: array
                  items:
                    $ref: '#/components/schemas/Screenshot'
      responses:
        '201':
          description: Document created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Document'
        '400':
          description: Invalid input
        '401':
          description: Unauthorized
        '403':
          description: Usage limit exceeded

    get:
      summary: Get user documents
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
        - name: search
          in: query
          schema:
            type: string
      responses:
        '200':
          description: Documents retrieved
          content:
            application/json:
              schema:
                type: object
                properties:
                  documents:
                    type: array
                    items:
                      $ref: '#/components/schemas/Document'
                  pagination:
                    $ref: '#/components/schemas/Pagination'

  /documents/{id}:
    get:
      summary: Get document by ID
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Document retrieved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Document'
        '404':
          description: Document not found

    put:
      summary: Update document
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/DocumentUpdate'
      responses:
        '200':
          description: Document updated
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Document'
        '404':
          description: Document not found

    delete:
      summary: Delete document
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '204':
          description: Document deleted
        '404':
          description: Document not found

  /documents/{id}/export:
    post:
      summary: Export document
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                format:
                  type: string
                  enum: [pdf, docx, html]
      responses:
        '202':
          description: Export job queued
          content:
            application/json:
              schema:
                type: object
                properties:
                  jobId:
                    type: string
                  status:
                    type: string
                    enum: [queued, processing]

  /users/me:
    get:
      summary: Get current user profile
      tags:
        - Users
      security:
        - bearerAuth: []
      responses:
        '200':
          description: User profile retrieved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UserProfile'

  /users/me/subscription:
    get:
      summary: Get user subscription
      tags:
        - Users
      security:
        - bearerAuth: []
      responses:
        '200':
          description: Subscription retrieved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Subscription'

  /users/me/usage:
    get:
      summary: Get user usage statistics
      tags:
        - Users
      security:
        - bearerAuth: []
      responses:
        '200':
          description: Usage retrieved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Usage'

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    User:
      type: object
      properties:
        id:
          type: string
        email:
          type: string
          format: email
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time

    UserProfile:
      allOf:
        - $ref: '#/components/schemas/User'
        - type: object
          properties:
            subscription:
              $ref: '#/components/schemas/Subscription'
            usage:
              $ref: '#/components/schemas/Usage'

    Subscription:
      type: object
      properties:
        id:
          type: string
        plan:
          type: string
          enum: [free, pro]
        status:
          type: string
        currentPeriodEnd:
          type: string
          format: date-time

    Usage:
      type: object
      properties:
        documentsCreated:
          type: integer
        currentPeriodUsage:
          type: integer
        lastResetDate:
          type: string
          format: date-time

    Document:
      type: object
      properties:
        id:
          type: string
        title:
          type: string
        steps:
          type: array
          items:
            $ref: '#/components/schemas/Step'
        screenshots:
          type: array
          items:
            $ref: '#/components/schemas/Screenshot'
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time

    DocumentUpdate:
      type: object
      properties:
        title:
          type: string
        steps:
          type: array
          items:
            $ref: '#/components/schemas/Step'

    Step:
      type: object
      properties:
        id:
          type: string
        sequence:
          type: integer
        action:
          type: string
        description:
          type: string
        screenshotId:
          type: string

    Screenshot:
      type: object
      properties:
        id:
          type: string
        url:
          type: string
          format: uri
        width:
          type: integer
        height:
          type: integer
        filename:
          type: string

    Pagination:
      type: object
      properties:
        page:
          type: integer
        limit:
          type: integer
        total:
          type: integer
        totalPages:
          type: integer
```

## Database Schema

### MongoDB Schema Design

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

## Source Tree

```
docs-it/
├── packages/
│   ├── api/                    # Backend API service
│   │   ├── src/
│   │   │   ├── controllers/     # API controllers
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── document.controller.ts
│   │   │   │   ├── user.controller.ts
│   │   │   │   └── health.controller.ts
│   │   │   ├── services/       # Business logic services
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── document.service.ts
│   │   │   │   ├── user.service.ts
│   │   │   │   ├── storage.service.ts
│   │   │   │   └── export.service.ts
│   │   │   ├── repositories/   # Data access layer
│   │   │   │   ├── user.repository.ts
│   │   │   │   ├── document.repository.ts
│   │   │   │   └── job.repository.ts
│   │   │   ├── middleware/     # Express middleware
│   │   │   │   ├── auth.middleware.ts
│   │   │   │   ├── rate-limit.middleware.ts
│   │   │   │   ├── validation.middleware.ts
│   │   │   │   └── error-handler.middleware.ts
│   │   │   ├── models/         # Mongoose models
│   │   │   │   ├── user.model.ts
│   │   │   │   ├── document.model.ts
│   │   │   │   └── job.model.ts
│   │   │   ├── types/          # TypeScript types
│   │   │   │   ├── user.types.ts
│   │   │   │   ├── document.types.ts
│   │   │   │   └── api.types.ts
│   │   │   ├── utils/          # Utility functions
│   │   │   │   ├── logger.ts
│   │   │   │   ├── validators.ts
│   │   │   │   └── helpers.ts
│   │   │   ├── workers/        # Background workers
│   │   │   │   ├── document.worker.ts
│   │   │   │   ├── export.worker.ts
│   │   │   │   └── image.worker.ts
│   │   │   ├── config/         # Configuration
│   │   │   │   ├── database.ts
│   │   │   │   ├── redis.ts
│   │   │   │   ├── rabbitmq.ts
│   │   │   │   └── aws.ts
│   │   │   └── app.ts          # Express app entry point
│   │   ├── tests/              # Test files
│   │   │   ├── unit/
│   │   │   └── integration/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── extension/              # Chrome extension
│   │   ├── src/
│   │   │   ├── content/        # Content script
│   │   │   │   ├── recorder.ts
│   │   │   │   ├── screenshot.ts
│   │   │   │   └── dom-interaction.ts
│   │   │   ├── background/     # Service worker
│   │   │   │   ├── api-client.ts
│   │   │   │   ├── auth.ts
│   │   │   │   └── message-handlers.ts
│   │   │   ├── sidepanel/      # Extension side panel
│   │   │   │   ├── sidepanel.html
│   │   │   │   ├── sidepanel.ts
│   │   │   │   └── sidepanel.css
│   │   │   ├── shared/         # Shared utilities
│   │   │   │   ├── types.ts
│   │   │   │   ├── utils.ts
│   │   │   │   └── constants.ts
│   │   │   └── manifest.json
│   │   ├── dist/               # Built extension
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── webapp/                 # Web dashboard
│   │   ├── src/
│   │   │   ├── components/     # React components
│   │   │   ├── pages/          # Page components
│   │   │   ├── services/       # API services
│   │   │   ├── hooks/          # Custom hooks
│   │   │   ├── types/          # TypeScript types
│   │   │   └── utils/          # Utility functions
│   │   ├── public/             # Static assets
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── shared/                 # Shared code
│       ├── types/              # Shared types
│       ├── utils/              # Shared utilities
│       ├── constants/          # Shared constants
│       └── package.json
│
├── scripts/                    # Build and deployment scripts
│   ├── build.sh
│   ├── deploy.sh
│   ├── test.sh
│   └── lint.sh
│
├── infrastructure/             # Infrastructure as Code
│   ├── terraform/             # Terraform files
│   ├── docker/                # Docker files
│   └── kubernetes/            # Kubernetes manifests
│
├── docs/                      # Documentation
│   ├── api/                   # API documentation
│   ├── architecture/          # Architecture docs
│   ├── deployment/            # Deployment guides
│   └── development/           # Developer guides
│
├── .bmad-core/                # BMAD configuration
│   ├── templates/
│   ├── data/
│   ├── checklists/
│   └── tasks/
│
├── package.json               # Root package.json
├── pnpm-workspace.yaml       # Workspace configuration
├── tsconfig.base.json        # Base TypeScript config
├── .eslintrc.json            # ESLint configuration
├── .prettierrc.json          # Prettier configuration
├── jest.config.js            # Jest configuration
└── README.md                 # Project README
```

## Infrastructure and Deployment

### Infrastructure as Code

- **Tool:** Terraform 1.7.0
- **Location:** `infrastructure/terraform`
- **Approach:** Infrastructure as Code with version control, modular design for environments

### Deployment Strategy

- **Strategy:** Blue-Green deployment with automatic rollback
- **CI/CD Platform:** GitHub Actions
- **Pipeline Configuration:** `.github/workflows/`

### Environments

- **Development:** Local development environment - Docker Compose for local services
- **Staging:** Testing environment with production-like configuration - Full deployment on AWS with separate resources
- **Production:** Live production environment - High availability with multi-AZ deployment

### Environment Promotion Flow

```
Local Development → Staging → Production
       ↓                  ↓
Docker Compose     GitHub Actions
                       ↓
                  Automated Tests
                       ↓
                  Manual Approval
                       ↓
                  Production Deploy
```

### Rollback Strategy

- **Primary Method:** Automated rollback using previous Docker image
- **Trigger Conditions:** Error rate > 5%, response time > 2s, or manual trigger
- **Recovery Time Objective:** < 5 minutes for critical failures

## Error Handling Strategy

### General Approach

- **Error Model:** Custom error classes with error codes and user-friendly messages
- **Exception Hierarchy:** Base API Error → Specific error types (ValidationError, AuthenticationError, etc.)
- **Error Propagation:** Consistent error response format with correlation IDs

### Logging Standards

- **Library:** Winston 3.11.0
- **Format:** JSON structured logging with correlation IDs
- **Levels:** error, warn, info, debug (configurable per environment)
- **Required Context:**
  - Correlation ID: UUID for request tracing
  - Service Context: Service name and version
  - User Context: User ID when available

### Error Handling Patterns

#### External API Errors

- **Retry Policy:** Exponential backoff with max 3 retries
- **Circuit Breaker:** Open after 5 consecutive failures
- **Timeout Configuration:** 30 seconds for external API calls
- **Error Translation:** Map external errors to internal error codes

#### Business Logic Errors

- **Custom Exceptions:** ValidationError, BusinessRuleError, UsageLimitError
- **User-Facing Errors:** Localized error messages with suggested actions
- **Error Codes:** Standardized error codes for consistent client handling

#### Data Consistency

- **Transaction Strategy:** MongoDB transactions for multi-document operations
- **Compensation Logic:** Rollback operations for distributed transactions
- **Idempotency:** Idempotent API operations with request deduplication

## Coding Standards

### Core Standards

- **Languages & Runtimes:** TypeScript 5.3.3, Node.js 20.11.0
- **Style & Linting:** ESLint + Prettier with custom rules
- **Test Organization:** Test files alongside source files with `.test.ts` suffix

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Classes | PascalCase | `DocumentService` |
| Interfaces | PascalCase with I prefix | `IUser` |
| Variables | camelCase | `userId` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_DOCUMENT_SIZE` |
| Files | kebab-case | `user-service.ts` |
| Directories | kebab-case | `api-gateway/` |

### Critical Rules

- **No sensitive data in logs:** Never log passwords, tokens, or PII
- **All API responses must use ApiResponse wrapper:** Standardized response format
- **Database queries must use repository pattern:** Never use Mongoose directly in controllers
- **All external API calls must have timeout and retry logic:** Prevent cascading failures
- **Use dependency injection for services:** Enable testing and modularity
- **Always validate input at API boundaries:** Prevent invalid data propagation

### Language-Specific Guidelines

#### TypeScript Specifics

- **Type Safety:** Strict mode enabled, no `any` types without explicit comment
- **Interfaces over Types:** Use interfaces for object shapes, types for unions/primitives
- **Null Safety:** Use strict null checks and optional chaining
- **Async/Await:** Prefer async/await over promises for readability

## Test Strategy and Standards

### Testing Philosophy

- **Approach:** Test-driven development for critical paths, test-after for UI components
- **Coverage Goals:** 80% unit coverage for business logic, key E2E workflows
- **Test Pyramid:** 70% unit tests, 20% integration tests, 10% E2E tests

### Test Types and Organization

#### Unit Tests

- **Framework:** Jest 29.7.0
- **File Convention:** `{filename}.test.ts`
- **Location:** Same directory as source files
- **Mocking Library:** jest.mock for external dependencies
- **Coverage Requirement:** 80% for business logic

**AI Agent Requirements:**
- Generate tests for all public methods
- Cover edge cases and error conditions
- Follow AAA pattern (Arrange, Act, Assert)
- Mock all external dependencies

#### Integration Tests

- **Scope:** Service-to-service communication, database operations
- **Location:** `tests/integration/`
- **Test Infrastructure:**
  - **Database:** In-memory MongoDB for unit tests, testcontainers for integration
  - **Message Queue:** Embedded in-memory for tests
  - **External APIs:** Jest mocks with predefined responses

#### End-to-End Tests

- **Framework:** Cypress 13.6.0
- **Scope:** Chrome extension workflows, web dashboard user journeys
- **Environment:** Dedicated staging environment with test data
- **Test Data:** Factory pattern with test database cleanup

### Test Data Management

- **Strategy:** Factory pattern with test database isolation
- **Fixtures:** `tests/fixtures/` directory with test data
- **Factories:** Database seed factories for consistent test data
- **Cleanup:** Transaction rollback and database truncation after each test

### Continuous Testing

- **CI Integration:** GitHub Actions with parallel test execution
- **Performance Tests:** Load testing for API endpoints with k6
- **Security Tests:** OWASP ZAP for security scanning in CI

## Security

### Input Validation

- **Validation Library:** Joi 17.11.0
- **Validation Location:** API controllers before business logic
- **Required Rules:**
  - All external inputs MUST be validated
  - Validation at API boundary before processing
  - Whitelist approach preferred over blacklist

### Authentication & Authorization

- **Auth Method:** JWT with refresh tokens
- **Session Management:** Refresh token rotation with short-lived access tokens
- **Required Patterns:**
  - Bearer token authentication for all protected endpoints
  - Role-based authorization checks at controller level
  - Token refresh without re-authentication

### Secrets Management

- **Development:** Environment variables in `.env` files
- **Production:** AWS Secrets Manager with IAM roles
- **Code Requirements:**
  - NEVER hardcode secrets
  - Access via configuration service only
  - No secrets in logs or error messages

### API Security

- **Rate Limiting:** Express-rate-limit with Redis storage
- **CORS Policy:** Strict CORS configuration for web dashboard and extension
- **Security Headers:** Helmet middleware for security headers
- **HTTPS Enforcement:** Strict HTTPS with HSTS headers

### Data Protection

- **Encryption at Rest:** AWS S3 encryption, MongoDB encryption at rest
- **Encryption in Transit:** TLS 1.3 for all communications
- **PII Handling:** Data minimization, user consent for data processing
- **Logging Restrictions:** No PII in logs, data masking for sensitive information

### Dependency Security

- **Scanning Tool:** npm audit + Snyk for vulnerability scanning
- **Update Policy:** Weekly security updates, patch critical vulnerabilities within 24h
- **Approval Process:** Security review for new dependencies

### Security Testing

- **SAST Tool:** ESLint security plugin, TypeScript strict mode
- **DAST Tool:** OWASP ZAP for penetration testing
- **Penetration Testing:** Quarterly penetration testing by third-party

## Checklist Results Report

*Execute the architect checklist to validate the architecture*

## Next Steps

### For Project Owner

1. Review this architecture document with the development team
2. Validate technology choices and architectural decisions
3. Approve the development roadmap and resource allocation

### For Development Team

1. Set up the monorepo structure with the defined folders
2. Install and configure all tools from the Tech Stack
3. Implement the core infrastructure components (database, message queue, etc.)
4. Begin with Epic 1: Foundation & Core Recording implementation

### For UI Development

Use the **Frontend Architecture Mode** with this document as input to create detailed frontend architecture for both the Chrome extension and web dashboard components.

**Frontend Architecture Prompt:**
Create detailed frontend architecture for docs-it Chrome extension and web dashboard based on this backend architecture document. Focus on:
- Chrome extension (Manifest V3) architecture with content script and service worker
- Web dashboard using modern React/Next.js patterns
- Component design system with Bureau Grot + Inter typography
- State management across extension and web app
- Integration patterns with backend APIs
- Performance optimization for browser extension size and memory usage
- Responsive design for all screen sizes
- Accessibility compliance (WCAG AA)