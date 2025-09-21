# Test Strategy and Standards

## Testing Philosophy

- **Approach:** Test-driven development for critical paths, test-after for UI components
- **Coverage Goals:** 80% unit coverage for business logic, key E2E workflows
- **Test Pyramid:** 70% unit tests, 20% integration tests, 10% E2E tests

## Test Types and Organization

### Unit Tests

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

### Integration Tests

- **Scope:** Service-to-service communication, database operations
- **Location:** `tests/integration/`
- **Test Infrastructure:**
  - **Database:** In-memory MongoDB for unit tests, testcontainers for integration
  - **Message Queue:** Embedded in-memory for tests
  - **External APIs:** Jest mocks with predefined responses

### End-to-End Tests

- **Framework:** Cypress 13.6.0
- **Scope:** Chrome extension workflows, web dashboard user journeys
- **Environment:** Dedicated staging environment with test data
- **Test Data:** Factory pattern with test database cleanup

## Test Data Management

- **Strategy:** Factory pattern with test database isolation
- **Fixtures:** `tests/fixtures/` directory with test data
- **Factories:** Database seed factories for consistent test data
- **Cleanup:** Transaction rollback and database truncation after each test

## Continuous Testing

- **CI Integration:** GitHub Actions with parallel test execution
- **Performance Tests:** Load testing for API endpoints with k6
- **Security Tests:** OWASP ZAP for security scanning in CI
