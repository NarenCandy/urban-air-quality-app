import app from './app';
import { getNodeEnvironment, getServerPort } from './config/environment';

const port = getServerPort();
const environment = getNodeEnvironment();

const server = app.listen(port, () => {
  console.log('Urban Air Quality Assistant backend started');
  console.log(`Server running on http://localhost:${port}`);
  console.log(`Environment: ${environment}`);
  console.log(`Health check: http://localhost:${port}/health`);
});

function shutdown(): void {
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

export default app;
