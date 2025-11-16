import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const experience = await prisma.experience.findUnique({
      where: { id: params.id },
    })

    if (!experience || experience.userId !== session.user.id) {
      return NextResponse.json({ error: 'Experience not found' }, { status: 404 })
    }

    return NextResponse.json({
      id: experience.id,
      category: experience.category,
      categoryName: JSON.parse(experience.params).name,
      params: JSON.parse(experience.params),
      duration: experience.duration,
      prompt: experience.prompt,
      createdAt: experience.createdAt,
      isFavorite: experience.isFavorite,
    })
  } catch (error) {
    console.error('Get experience error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Toggle favorite
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const experience = await prisma.experience.findUnique({
      where: { id: params.id },
    })

    if (!experience || experience.userId !== session.user.id) {
      return NextResponse.json({ error: 'Experience not found' }, { status: 404 })
    }

    const updated = await prisma.experience.update({
      where: { id: params.id },
      data: { isFavorite: !experience.isFavorite },
    })

    return NextResponse.json({ isFavorite: updated.isFavorite })
  } catch (error) {
    console.error('Toggle favorite error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
