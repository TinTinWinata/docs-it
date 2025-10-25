# Source Tree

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
