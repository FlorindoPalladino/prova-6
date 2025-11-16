import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create subscription plans
  const plans = [
    {
      name: 'FREE',
      price: 0,
      generationsPerMonth: 3,
      maxDuration: 120,
      qualityLevel: 'standard',
      features: JSON.stringify(['Basic categories', 'Standard quality', 'Limited history']),
    },
    {
      name: 'PRO',
      price: 9.99,
      stripePriceId: process.env.STRIPE_PRO_PRICE_ID || null,
      generationsPerMonth: 30,
      maxDuration: 240,
      qualityLevel: 'high',
      features: JSON.stringify(['All categories', 'High quality', 'Full history', 'Favorites']),
    },
    {
      name: 'PREMIUM',
      price: 19.99,
      stripePriceId: process.env.STRIPE_PREMIUM_PRICE_ID || null,
      generationsPerMonth: 100,
      maxDuration: 300,
      qualityLevel: 'ultra',
      features: JSON.stringify([
        'All categories',
        'Ultra quality',
        'Unlimited history',
        'Favorites',
        'Priority generation',
      ]),
    },
  ]

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { name: plan.name },
      update: plan,
      create: plan,
    })
    console.log(`Created/updated plan: ${plan.name}`)
  }

  console.log('Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
