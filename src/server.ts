import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';

async function bootstrap(): Promise<void> {
  await connectDb();
  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`Salon CRM API listening on http://localhost:${env.PORT} [${env.NODE_ENV}]`);
    console.log(`Health: http://localhost:${env.PORT}/health`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
