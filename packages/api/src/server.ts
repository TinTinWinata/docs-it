import app from './app';
import { DatabaseConfig } from './config/database';
import { config } from './config';

async function startServer() {
  try {
    // Connect to database
    await DatabaseConfig.getInstance().connect(config.database);
    console.log('✅ Database connected successfully');

    // Start server
    const server = app.listen(config.port, () => {
      console.log(`🚀 API server running on port ${config.port}`);
      console.log(`🌍 Environment: ${config.environment}`);
      console.log(`📚 API Documentation: http://localhost:${config.port}/health`);
    });

    // Handle server errors
    server.on('error', (error: any) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${config.port} is already in use`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', error);
      }
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();

export default startServer;