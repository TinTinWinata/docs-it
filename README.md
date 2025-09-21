# docs-it

Chrome extension for screenshot and documentation management.

## Project Structure

This is a monorepo containing the following packages:

- `packages/api` - Backend API service
- `packages/extension` - Chrome extension
- `packages/webapp` - Web dashboard
- `packages/shared` - Shared code and utilities

## Prerequisites

- Node.js 20.11.0 or higher
- pnpm 8.15.0 or higher

## Setup

1. Clone the repository:
```bash
git clone https://github.com/your-username/docs-it.git
cd docs-it
```

2. Install dependencies:
```bash
pnpm install
```

3. Build all packages:
```bash
pnpm build
```

## Development

### Start development servers:

```bash
# Start all development servers
pnpm dev

# Start specific package
pnpm -F docs-it-webapp dev
pnpm -F docs-it-api dev
```

### Testing:

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm -F docs-it-api test
```

### Linting:

```bash
# Run linter
pnpm lint

# Fix linting issues
pnpm lint:fix
```

## Building

```bash
# Build all packages
pnpm build

# Build specific package
pnpm -F docs-it-extension build
```

## Deployment

The project is automatically deployed using GitHub Actions when changes are pushed to the main branch.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT