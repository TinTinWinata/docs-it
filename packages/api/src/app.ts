import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createApiResponse } from 'docs-it-shared';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (_, res) => {
  res.json(createApiResponse({ status: 'ok', timestamp: new Date().toISOString() }));
});

// Start server
app.listen(PORT, () => {
  console.log(`API server running on port ${PORT}`);
});

export default app;