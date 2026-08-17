import Redis, { RedisOptions } from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

export const redisOptions: RedisOptions = {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
};

export const redisClient = new Redis(redisUrl, redisOptions);

redisClient.on('connect', () => {
  console.log('[Redis] Connected to Redis server in Order Service.');
});

redisClient.on('error', (err) => {
  console.warn('[Redis Warning Order Service]: Connection failed or offline.', err.message);
});
