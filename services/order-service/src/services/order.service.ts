import { AppError } from '../utils/AppError';
import * as orderRepo from '../repositories/order.repository';
import { dispatchOrderPostProcessing } from '../queues/order.queue';

interface OrderItemDto {
  productId: number;
  title: string;
  price: number;
  quantity: number;
  thumbnail?: string;
}

export const createOrder = async (
  userId: string,
  dto: { shippingAddress: string; items: OrderItemDto[] }
) => {
  const subtotal = dto.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const shipping = subtotal > 150 ? 0 : 9.99;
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

export const getOrderById = async (userId: string, id: string) => {
  const order = await orderRepo.findOrderByIdAndUser(id, userId);
  if (!order) throw new AppError(404, 'Order not found.');
  return order;
};
