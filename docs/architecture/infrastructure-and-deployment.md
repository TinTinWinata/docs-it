# Infrastructure and Deployment

## Infrastructure as Code

- **Tool:** Terraform 1.7.0
- **Location:** `infrastructure/terraform`
- **Approach:** Infrastructure as Code with version control, modular design for environments

## Deployment Strategy

- **Strategy:** Blue-Green deployment with automatic rollback
- **CI/CD Platform:** GitHub Actions
- **Pipeline Configuration:** `.github/workflows/`

## Environments

- **Development:** Local development environment - Docker Compose for local services
- **Staging:** Testing environment with production-like configuration - Full deployment on AWS with separate resources
- **Production:** Live production environment - High availability with multi-AZ deployment

## Environment Promotion Flow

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

## Rollback Strategy

- **Primary Method:** Automated rollback using previous Docker image
- **Trigger Conditions:** Error rate > 5%, response time > 2s, or manual trigger
- **Recovery Time Objective:** < 5 minutes for critical failures
