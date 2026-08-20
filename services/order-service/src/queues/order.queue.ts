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

export const orderQueue = new Queue<OrderJobData, any, string>(ORDER_QUEUE_NAME, {
  connection: connectionOptions,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: { age: 3600, count: 100 },
    removeOnFail: { age: 86400, count: 500 },
  },
});

export const dispatchOrderPostProcessing = async (data: OrderJobData) => {
  try {
    const job = await orderQueue.add('process-order-confirmation', data);
    console.log(`[Queue] Order job #${job.id} queued for Order ID: ${data.orderId}`);
    return job;
  } catch (error) {
    console.warn('[Queue Warning Order Service]: Failed to dispatch order job to Redis queue. Proceeding safely.', error);
    return null;
  }
};
