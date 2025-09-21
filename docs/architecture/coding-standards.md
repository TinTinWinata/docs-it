# Coding Standards

## Core Standards

- **Languages & Runtimes:** TypeScript 5.3.3, Node.js 20.11.0
- **Style & Linting:** ESLint + Prettier with custom rules
- **Test Organization:** Test files alongside source files with `.test.ts` suffix

## Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Classes | PascalCase | `DocumentService` |
| Interfaces | PascalCase with I prefix | `IUser` |
| Variables | camelCase | `userId` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_DOCUMENT_SIZE` |
| Files | kebab-case | `user-service.ts` |
| Directories | kebab-case | `api-gateway/` |

## Critical Rules

- **No sensitive data in logs:** Never log passwords, tokens, or PII
- **All API responses must use ApiResponse wrapper:** Standardized response format
- **Database queries must use repository pattern:** Never use Mongoose directly in controllers
- **All external API calls must have timeout and retry logic:** Prevent cascading failures
- **Use dependency injection for services:** Enable testing and modularity
- **Always validate input at API boundaries:** Prevent invalid data propagation

## Language-Specific Guidelines

### TypeScript Specifics

- **Type Safety:** Strict mode enabled, no `any` types without explicit comment
- **Interfaces over Types:** Use interfaces for object shapes, types for unions/primitives
- **Null Safety:** Use strict null checks and optional chaining
- **Async/Await:** Prefer async/await over promises for readability
