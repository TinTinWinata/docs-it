# Components

## Chrome Extension

**Responsibility:** Browser-based recording, screenshot capture, and user interface

**Key Interfaces:**
- Content script DOM interaction API
- Background service worker API
- Extension side panel UI
- Screenshot capture interface
- Recording control interface

**Dependencies:** None (client-side)

**Technology Stack:** Manifest V3, TypeScript, Chrome Extension APIs

## API Gateway

**Responsibility:** Central request routing, authentication, rate limiting

**Key Interfaces:**
- REST API endpoints (/api/v1/*)
- Authentication middleware
- Rate limiting middleware
- CORS configuration
- Request/response logging

**Dependencies:** User Service, Document Service, Storage Service

**Technology Stack:** Express.js, TypeScript, JWT, Winston

## Document Service

**Responsibility:** Document generation, storage, and management

**Key Interfaces:**
- Document CRUD operations
- Document generation pipeline
- Document template system
- Document search and filtering
- Version management

**Dependencies:** MongoDB, S3, RabbitMQ, User Service

**Technology Stack:** Express.js, Mongoose, AWS SDK, TypeScript

## User Service

**Responsibility:** User authentication, subscription management, and usage tracking

**Key Interfaces:**
- User registration/login
- Subscription management
- Usage tracking and limits
- User profile management
- Authentication endpoints

**Dependencies:** MongoDB, Redis, Payment Processor

**Technology Stack:** Express.js, Mongoose, Redis, JWT, TypeScript

## Storage Service

**Responsibility:** File upload, download, and S3 integration

**Key Interfaces:**
- Screenshot upload/download
- Document export storage
- File management API
- CDN integration

**Dependencies:** AWS S3, Cloudflare, Document Service

**Technology Stack:** AWS SDK, TypeScript, Express.js

## Worker Services

**Responsibility:** Background processing for document generation and exports

**Key Interfaces:**
- RabbitMQ job consumer
- Document generation jobs
- PDF/Word export jobs
- Screenshot optimization jobs
- Email notification jobs (future)

**Dependencies:** RabbitMQ, MongoDB, S3, Document Service

**Technology Stack:** TypeScript, PDF generation libraries, Word libraries

## Component Diagrams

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
