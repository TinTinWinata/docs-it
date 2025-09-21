# Tech Stack

## Cloud Infrastructure

- **Provider:** AWS
- **Key Services:** EC2, S3, MongoDB Atlas, Cloudflare, RabbitMQ
- **Deployment Regions:** us-east-1 (primary), with CDN edge locations globally

## Technology Stack Table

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
