import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface GetProductsQuery {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
}

export const getProducts = async ({
  page = 1,
  limit = 20,
  category,
  search,
}: GetProductsQuery) => {
  // Prisma where clause
  const where: any = {};
  
  if (category) {
    where.categorySlug = category;
  }
  
  if (search) {
    where.OR = [
      { title: { contains: search } }, // SQLite doesn't support full-text search easily in Prisma out-of-the-box, so we use contains
      { description: { contains: search } }
    ];
  }

  const skip = (page - 1) * limit;
  
  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      include: {
        category: true // Optionally include category details
      }
    })
  ]);

  return {
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getProductById = async (id: number) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true
    }
  });
  return product;
};

export const getCategories = async () => {
  return await prisma.category.findMany();
};
