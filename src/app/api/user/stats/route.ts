import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { TIER_LIMITS } from '@/lib/dream-categories'
import { SubscriptionTier } from '@/types'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Reset monthly counter if needed
    const now = new Date()
    const lastReset = new Date(user.lastGenerationReset)
    let generationsThisMonth = user.generationsThisMonth

    if (now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear()) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          generationsThisMonth: 0,
          lastGenerationReset: now,
        },
      })
      generationsThisMonth = 0
    }

    const tier = user.subscriptionTier as SubscriptionTier
    const limits = TIER_LIMITS[tier]

    return NextResponse.json({
      generationsThisMonth,
      subscriptionTier: user.subscriptionTier,
      remainingGenerations: Math.max(0, limits.generationsPerMonth - generationsThisMonth),
    })
  } catch (error) {
    console.error('Get user stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
