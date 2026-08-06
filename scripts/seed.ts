import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const DUMMYJSON_URL = 'https://dummyjson.com';

async function seed() {
  console.log('Connecting to database...');

  // Guard: skip if data already exists
  const productCount = await prisma.product.count();
  if (productCount > 0) {
    console.log(`Skipping seed — ${productCount} products already exist.`);
    await prisma.$disconnect();
    process.exit(0);
  }

  console.log('Seeding categories...');
  const catRes = await fetch(`${DUMMYJSON_URL}/products/categories`);
  const categories = await catRes.json() as any[];

  // Insert categories
  for (const c of categories) {
    await prisma.category.create({
      data: {
        slug: c.slug,
        name: c.name,
      }
    });
  }

  console.log('Seeding products...');
  // DummyJSON returns 30 by default, let's get a bunch
  const prodRes = await fetch(`${DUMMYJSON_URL}/products?limit=200&skip=0`);
  const { products } = await prodRes.json() as any;

  // Insert products
  for (const p of products) {
    // Make sure category exists, dummyjson sometimes has products with categories that are not in the category list
    const catExists = await prisma.category.findUnique({ where: { slug: p.category } });
    
    if (!catExists) {
      await prisma.category.create({
        data: {
          slug: p.category,
          name: p.category
        }
      });
    }

    await prisma.product.create({
      data: {
        id: p.id,
        title: p.title,
        description: p.description,
        price: p.price,
        stock: p.stock,
        rating: p.rating,
        thumbnail: p.thumbnail,
        images: JSON.stringify(p.images),
        brand: p.brand,
        categorySlug: p.category,
      }
    });
  }

  console.log(`Seeded ${products.length} products across ${categories.length} categories.`);
  await prisma.$disconnect();
  process.exit(0);
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await prisma.$disconnect();
  process.exit(1);
});
