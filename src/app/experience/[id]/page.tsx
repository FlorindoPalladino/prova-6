'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ExperienceViewer } from '@/components/experience-viewer'

interface ExperienceData {
  id: string
  category: string
  categoryName: string
  params: any
  duration: number
}

export default function ExperiencePage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [experience, setExperience] = useState<ExperienceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (status === 'authenticated') {
      fetchExperience()
    }
  }, [status, params.id])

  const fetchExperience = async () => {
    try {
      const response = await fetch(`/api/experiences/${params.id}`)
      if (!response.ok) {
        throw new Error('Experience not found')
      }
      const data = await response.json()
      setExperience(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = () => {
    router.push('/dashboard?completed=true')
  }

  const handleExit = () => {
    router.push('/dashboard')
  }

  if (loading || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-dream-500/30 border-t-dream-500 rounded-full animate-spin mb-4 mx-auto" />
          <p className="text-gray-400">Loading experience...</p>
        </div>
      </div>
    )
  }

  if (error || !experience) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-display mb-4 text-red-400">Error</h2>
          <p className="text-gray-400 mb-6">{error || 'Experience not found'}</p>
          <button onClick={() => router.push('/dashboard')} className="dream-button">
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <ExperienceViewer
      params={experience.params}
      duration={experience.duration}
      onComplete={handleComplete}
      onExit={handleExit}
    />
  )
}
