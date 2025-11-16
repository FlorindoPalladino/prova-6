import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const experiences = await prisma.experience.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50, // Limit to last 50 experiences
    })

    const formattedExperiences = experiences.map((exp) => {
      const params = JSON.parse(exp.params)
      return {
        id: exp.id,
        prompt: exp.prompt,
        category: exp.category,
        categoryName: params.name || exp.category,
        duration: exp.duration,
        createdAt: exp.createdAt.toISOString(),
        isFavorite: exp.isFavorite,
      }
    })

    return NextResponse.json(formattedExperiences)
  } catch (error) {
    console.error('Get experiences error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
