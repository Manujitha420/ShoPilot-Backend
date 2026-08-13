import Redis, { RedisOptions } from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

export const redisOptions: RedisOptions = {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
};

// Singleton Redis connection for general commands & Pub/Sub
export const redisClient = new Redis(redisUrl, redisOptions);

redisClient.on('connect', () => {
  console.log('[Redis] Connected to Redis server successfully.');
});

redisClient.on('error', (err) => {
  console.warn('[Redis Warning]: Redis connection failed or offline.', err.message);
});

/** Helper function to parse host/port/password for options if needed */
export const getRedisConnectionOptions = () => {
  return redisOptions;
};
