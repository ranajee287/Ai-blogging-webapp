import prisma from './lib/prisma.js';

async function main() {
  try {
    console.log('Testing DB connection and queries...');
    const postCount = await prisma.post.count();
    console.log('Post count:', postCount);
    const categoryCount = await prisma.category.count();
    console.log('Category count:', categoryCount);
    console.log('DB Query test successful!');
    process.exit(0);
  } catch (err) {
    console.error('DB Query test failed!');
    console.error('Error Details:', err);
    process.exit(1);
  }
}

main();
