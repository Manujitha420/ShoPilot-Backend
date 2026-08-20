import { Queue, ConnectionOptions } from 'bullmq';

export interface OrderJobData {
  orderId: string;
  userId: string;
  totalAmount: number;
  shippingAddress: string;
  itemCount: number;
  createdAt: string;
}

const connectionOptions: ConnectionOptions = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
};

export const ORDER_QUEUE_NAME = 'order-processing';

// BullMQ Queue Producer Instance
export const orderQueue = new Queue<OrderJobData, any, string>(ORDER_QUEUE_NAME, {
  connection: connectionOptions,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000, // 2s, 4s, 8s retries on failure
    },
    removeOnComplete: { age: 3600, count: 100 }, // Keep last 100 completed jobs for audit
    removeOnFail: { age: 86400, count: 500 },
  },
});

/**
 * Dispatch an order post-processing job to the queue.
 */
export const dispatchOrderPostProcessing = async (data: OrderJobData) => {
  try {
    const job = await orderQueue.add('process-order-confirmation', data);
    console.log(`[Queue] Order job #${job.id} queued for Order ID: ${data.orderId}`);
    return job;
  } catch (error) {
    console.warn('[Queue Warning]: Failed to dispatch order job to Redis queue (Redis offline?). Proceeding safely.', error);
    return null;
  }
};
