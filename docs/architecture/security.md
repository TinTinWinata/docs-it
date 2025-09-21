# Security

## Input Validation

- **Validation Library:** Joi 17.11.0
- **Validation Location:** API controllers before business logic
- **Required Rules:**
  - All external inputs MUST be validated
  - Validation at API boundary before processing
  - Whitelist approach preferred over blacklist

## Authentication & Authorization

- **Auth Method:** JWT with refresh tokens
- **Session Management:** Refresh token rotation with short-lived access tokens
- **Required Patterns:**
  - Bearer token authentication for all protected endpoints
  - Role-based authorization checks at controller level
  - Token refresh without re-authentication

## Secrets Management

- **Development:** Environment variables in `.env` files
- **Production:** AWS Secrets Manager with IAM roles
- **Code Requirements:**
  - NEVER hardcode secrets
  - Access via configuration service only
  - No secrets in logs or error messages

## API Security

- **Rate Limiting:** Express-rate-limit with Redis storage
- **CORS Policy:** Strict CORS configuration for web dashboard and extension
- **Security Headers:** Helmet middleware for security headers
- **HTTPS Enforcement:** Strict HTTPS with HSTS headers

## Data Protection

- **Encryption at Rest:** AWS S3 encryption, MongoDB encryption at rest
- **Encryption in Transit:** TLS 1.3 for all communications
- **PII Handling:** Data minimization, user consent for data processing
- **Logging Restrictions:** No PII in logs, data masking for sensitive information

## Dependency Security

- **Scanning Tool:** npm audit + Snyk for vulnerability scanning
- **Update Policy:** Weekly security updates, patch critical vulnerabilities within 24h
- **Approval Process:** Security review for new dependencies

## Security Testing

- **SAST Tool:** ESLint security plugin, TypeScript strict mode
- **DAST Tool:** OWASP ZAP for penetration testing
- **Penetration Testing:** Quarterly penetration testing by third-party
