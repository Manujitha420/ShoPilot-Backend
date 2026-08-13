import { Worker, Job, ConnectionOptions } from 'bullmq';
import { ORDER_QUEUE_NAME, OrderJobData } from '../queues/order.queue';

const connectionOptions: ConnectionOptions = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
};

let worker: Worker<OrderJobData> | null = null;

export const initOrderWorker = () => {
  if (worker) return worker;

  worker = new Worker<OrderJobData>(
    ORDER_QUEUE_NAME,
    async (job: Job<OrderJobData>) => {
      console.log(`[Worker] Starting task '${job.name}' (Job ID: ${job.id}) for Order ${job.data.orderId}`);

      // Simulate background processing steps
      if (job.name === 'process-order-confirmation') {
        // Step 1: Simulate email notification processing
        console.log(`[Worker -> Email]: Sending order confirmation email for Order #${job.data.orderId} (User: ${job.data.userId})`);
        await new Promise((res) => setTimeout(res, 500));

        // Step 2: Simulate inventory & analytics sync
        console.log(`[Worker -> Analytics]: Logged order event. Total: $${job.data.totalAmount.toFixed(2)} (${job.data.itemCount} items)`);
        await new Promise((res) => setTimeout(res, 300));
      }

      return { processed: true, completedAt: new Date().toISOString() };
    },
    {
      connection: connectionOptions,
      concurrency: 5, // Process up to 5 jobs concurrently
    }
  );

  worker.on('completed', (job: Job<OrderJobData>) => {
    console.log(`[Worker Success] Job ${job.id} for Order ${job.data.orderId} completed successfully.`);
  });

  worker.on('failed', (job: Job<OrderJobData> | undefined, err: Error) => {
    console.error(`[Worker Error] Job ${job?.id} failed with error: ${err.message}`);
  });

  worker.on('error', (err: Error) => {
    console.warn(`[Worker Warning]: Redis connection worker error: ${err.message}`);
  });

  console.log('[Worker] Order processing worker initialized.');
  return worker;
};

export const closeOrderWorker = async () => {
  if (worker) {
    await worker.close();
    console.log('[Worker] Order worker closed cleanly.');
  }
};
