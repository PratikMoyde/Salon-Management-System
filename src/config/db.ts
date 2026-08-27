import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDb(): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    console.log('[db] MongoDB connected');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB connection error:', err);
  });

  const conn = await mongoose.connect(env.MONGODB_URI);

  // Drop leftover unique index from an earlier schema that had `slug`.
  // Duplicate null slugs cause POST /plans to 500 with E11000.
  try {
    await conn.connection.collection('plans').dropIndex('slug_1');
  } catch {
    /* index absent */
  }

  return conn;
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
  console.log('[db] MongoDB disconnected');
}
