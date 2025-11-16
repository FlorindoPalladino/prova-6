import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { analyzeDreamPrompt, generateAudioParams, generateVisualParams } from '@/lib/dream-analyzer'
import { TIER_LIMITS } from '@/lib/dream-categories'
import { SubscriptionTier } from '@/types'
import { z } from 'zod'

const generateSchema = z.object({
  prompt: z.string().min(3, 'Prompt must be at least 3 characters').max(500),
})

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user data
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if user accepted disclaimer
    if (!user.acceptedDisclaimer) {
      return NextResponse.json(
        { error: 'Please accept the disclaimer before generating experiences' },
        { status: 403 }
      )
    }

    // Check subscription limits
    const tier = user.subscriptionTier as SubscriptionTier
    const limits = TIER_LIMITS[tier]

    // Reset monthly counter if needed
    const now = new Date()
    const lastReset = new Date(user.lastGenerationReset)
    if (now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear()) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          generationsThisMonth: 0,
          lastGenerationReset: now,
        },
      })
      user.generationsThisMonth = 0
    }

    // Check generation limit
    if (user.generationsThisMonth >= limits.generationsPerMonth) {
      return NextResponse.json(
        {
          error: `Monthly generation limit reached (${limits.generationsPerMonth}). Upgrade your plan for more.`,
        },
        { status: 403 }
      )
    }

    // Validate request body
    const body = await request.json()
    const validation = generateSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      )
    }

    const { prompt } = validation.data

    // Analyze the dream prompt
    let analysis
    try {
      analysis = await analyzeDreamPrompt(prompt)
    } catch (error: any) {
      return NextResponse.json(
        { error: error.message || 'Failed to analyze prompt' },
        { status: 400 }
      )
    }

    // Generate audio and visual parameters
    const audioParams = generateAudioParams(analysis.params)
    const visualParams = generateVisualParams(analysis.params)

    // Calculate duration based on tier
    const duration = Math.min(
      analysis.params.duration.max,
      Math.max(analysis.params.duration.min, limits.maxDuration)
    )

    // Save experience to database
    const experience = await prisma.experience.create({
      data: {
        userId: user.id,
        prompt: analysis.sanitizedPrompt,
        category: analysis.category,
        params: JSON.stringify({
          ...analysis.params,
          audio: audioParams,
          visual: visualParams,
        }),
        duration,
      },
    })

    // Increment generation counter
    await prisma.user.update({
      where: { id: user.id },
      data: {
        generationsThisMonth: user.generationsThisMonth + 1,
      },
    })

    return NextResponse.json({
      success: true,
      experience: {
        id: experience.id,
        category: analysis.category,
        categoryName: analysis.params.name,
        params: {
          ...analysis.params,
          audio: audioParams,
          visual: visualParams,
        },
        duration,
        confidence: analysis.confidence,
      },
    })
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
