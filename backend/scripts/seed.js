import 'dotenv/config';
import prisma from '../lib/prisma.js';
console.log('--- DB URL Status ---', process.env.DATABASE_URL ? 'FOUND (PROBING)' : 'NOT FOUND');
import bcrypt from 'bcryptjs';

async function seed() {
  try {
    console.log('🚀 Starting SQL Seeding Protocol...');

    // 1. Clear existing
    console.log('--- Wiping Articles ---');
    try {
      await prisma.post.deleteMany({});
    } catch (err) {
      console.error('❌ Post Wipe Failed:', err.message);
      if (err.cause) console.error('🔍 Detail:', JSON.stringify(err.cause, null, 2));
      throw err;
    }

    console.log('--- Wiping Personnel ---');
    await prisma.author.deleteMany({});
    console.log('--- Wiping Taxonomy ---');
    await prisma.category.deleteMany({});

    // 2. Seed Categories
    console.log('--- Seeding Taxonomy ---');
    const categories = await Promise.all([
      prisma.category.create({ data: { name: 'Life Insurance', slug: 'life-insurance', description: 'Life coverage' } }),
      prisma.category.create({ data: { name: 'Health Insurance', slug: 'health-insurance', description: 'Medical' } }),
      prisma.category.create({ data: { name: 'Auto Insurance', slug: 'auto-insurance', description: 'Vehicle' } })
    ]);

    // 3. Seed Author
    console.log('--- Seeding Personnel ---');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('author123', salt);
    const author = await prisma.author.create({
      data: {
        name: 'Sarah Connor',
        email: 'sarah@insureiq.ai',
        bio: 'Senior Insurance Analyst at InsureIQ AI Labs.',
        password: hashedPassword,
        role: 'author',
        status: 'active'
      }
    });

    // 4. Seed Posts
    console.log('--- Seeding Articles ---');
    await prisma.post.createMany({
      data: [
        {
          title: 'The AI Revolution in Life Insurance',
          slug: 'ai-revolution-life-insurance',
          content: '<h1>The Future is Here</h1><p>Artificial Intelligence is transforming how we assess risk and manage life insurance policies...</p>',
          excerpt: 'How AI is reshaping the most complex insurance sector.',
          status: 'published',
          categoryId: categories[0].id,
          authorId: author.id
        },
        {
          title: 'Top 5 Health Insurance Trends for 2026',
          slug: 'health-insurance-trends-2026',
          content: '<h1>2026 Outlook</h1><p>From personalized premiums to tele-medicine integration, health insurance is evolving rapidly...</p>',
          excerpt: 'Stay ahead of the curve with these emerging medical trends.',
          status: 'published',
          categoryId: categories[1].id,
          authorId: author.id
        }
      ]
    });

    console.log('✅ SQL Seeding Complete: Neon Database Populated.');
  } catch (error) {
    console.error('❌ Seeding Error Root:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

seed();
