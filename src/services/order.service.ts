/**
 * order.service.ts — business logic for orders.
 *
 * This file knows NOTHING about HTTP (no req, res, next).
 * KEY BUSINESS RULES THAT LIVE HERE:
 *  - Tax is 8% of subtotal
 *  - Shipping is free for orders over $150, otherwise $9.99
 *  - After an order is created, the cart is automatically cleared
 */
import { AppError } from '../utils/AppError';
import * as orderRepo from '../repositories/order.repository';
import * as cartRepo from '../repositories/cart.repository';
import { dispatchOrderPostProcessing } from '../queues/order.queue';

interface OrderItemDto {
  productId: number;
  title: string;
  price: number;
  quantity: number;
  thumbnail?: string;
}

/**
 * Create a new order.
 * Calculates pricing, saves to DB, clears the user's cart, and dispatches background queue tasks.
 */
export const createOrder = async (
  userId: string,
  dto: { shippingAddress: string; items: OrderItemDto[] }
) => {
  // Business rule: calculate totals
  const subtotal = dto.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const tax = subtotal * 0.08; // 8% tax
  const shipping = subtotal > 150 ? 0 : 9.99; // free shipping over $150
  const totalAmount = subtotal + tax + shipping;

  const order = await orderRepo.createOrder({
    userId,
    shippingAddress: dto.shippingAddress,
    subtotal,
    tax,
    shipping,
    totalAmount,
    status: 'PAID',
    items: {
      create: dto.items.map((item) => ({
        productId: item.productId,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        thumbnail: item.thumbnail || '',
      })),
    },
  });

  // Business rule: clear the cart after successful checkout
  await cartRepo.clearCartByUser(userId);

  // Business rule: offload post-checkout tasks (emails, analytics, notifications) to BullMQ background queue
  await dispatchOrderPostProcessing({
    orderId: order.id,
    userId,
    totalAmount,
    shippingAddress: dto.shippingAddress,
    itemCount: dto.items.reduce((acc, item) => acc + item.quantity, 0),
    createdAt: order.createdAt.toISOString(),
  });

  return order;
};


/**
 * Get paginated orders for a user.
 * Returns orders AND pagination metadata (total pages, current page, etc.)
 */
export const getOrders = async (userId: string, page: number, limit: number) => {
  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    orderRepo.findOrdersByUser(userId, skip, limit),
    orderRepo.countOrdersByUser(userId),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single order by ID.
 * Throws 404 if it doesn't belong to this user.
 */
export const getOrderById = async (userId: string, id: string) => {
  const order = await orderRepo.findOrderByIdAndUser(id, userId);
  if (!order) throw new AppError(404, 'Order not found.');
  return order;
};
