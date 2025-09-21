# High Level Architecture

## Technical Summary

docs-it employs a hybrid microservices architecture with event-driven communication patterns, designed to handle browser-based documentation recording, processing, and delivery. The system combines a Chrome extension (Manifest V3) for user interaction capture with a scalable backend built on Node.js, MongoDB for document storage, and RabbitMQ for asynchronous processing. This architecture supports the core PRD goals of 70% faster documentation creation and "nearly zero friction" user experience by leveraging modern, scalable technologies that handle both real-time recording and background document generation efficiently.

## High Level Overview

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

## High Level Project Diagram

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

## Architectural and Design Patterns

**Event-Driven Architecture:** Using RabbitMQ for service decoupling and async processing - _Rationale:_ Document generation and export can be time-consuming, async processing prevents API blocking and improves user experience

**Repository Pattern:** Abstract data access logic with Mongoose repositories - _Rationale:_ Enables testing, clean separation of concerns, and future database migration flexibility

**JWT Stateless Authentication:** JWT tokens with refresh mechanism - _Rationale:_ Supports scaling across multiple service instances without session management complexity

**Command Query Responsibility Segregation (CQRS):** Separate read/write models for documents - _Rationale:_ Optimizes performance for document generation (write-heavy) vs viewing (read-heavy) operations

**Saga Pattern:** Document processing as distributed transactions - _Rationale:_ Ensures data consistency across multiple services during document generation workflows

**API Gateway Pattern:** Single entry point for all client requests - _Rationale:_ Centralizes authentication, rate limiting, and routing logic

**Background Worker Pattern:** Separate services for heavy processing - _Rationale:_ Maintains API responsiveness during document generation and export operations
