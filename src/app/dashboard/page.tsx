'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { DisclaimerModal } from '@/components/disclaimer-modal'
import { TIER_LIMITS } from '@/lib/dream-categories'
import { SubscriptionTier } from '@/types'

interface Experience {
  id: string
  prompt: string
  category: string
  categoryName: string
  duration: number
  createdAt: string
  isFavorite: boolean
}

interface UserStats {
  generationsThisMonth: number
  subscriptionTier: string
  remainingGenerations: number
}

export default function DashboardPage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [prompt, setPrompt] = useState('')
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [showDisclaimer, setShowDisclaimer] = useState(false)
  const [activeTab, setActiveTab] = useState<'generate' | 'history' | 'favorites'>('generate')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      // Check if disclaimer needs to be shown
      if (!session.user.acceptedDisclaimer) {
        setShowDisclaimer(true)
      }

      // Fetch user data
      fetchUserData()
      fetchExperiences()
    }
  }, [session])

  useEffect(() => {
    // Check for completion message
    if (searchParams.get('completed') === 'true') {
      setSuccess('Experience completed! We hope it was inspiring.')
      setTimeout(() => setSuccess(''), 5000)
    }
  }, [searchParams])

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/user/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Failed to fetch user stats:', error)
    }
  }

  const fetchExperiences = async () => {
    try {
      const response = await fetch('/api/experiences')
      if (response.ok) {
        const data = await response.json()
        setExperiences(data)
      }
    } catch (error) {
      console.error('Failed to fetch experiences:', error)
    }
  }

  const handleAcceptDisclaimer = async () => {
    try {
      const response = await fetch('/api/user/disclaimer', {
        method: 'POST',
      })

      if (response.ok) {
        setShowDisclaimer(false)
        // Update session
        await update({ acceptedDisclaimer: true })
      }
    } catch (error) {
      console.error('Failed to accept disclaimer:', error)
    }
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setGenerating(true)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Generation failed')
      }

      // Navigate to experience page
      router.push(`/experience/${data.experience.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  const handleToggleFavorite = async (id: string) => {
    try {
      const response = await fetch(`/api/experiences/${id}`, {
        method: 'PATCH',
      })

      if (response.ok) {
        const data = await response.json()
        setExperiences((prev) =>
          prev.map((exp) =>
            exp.id === id ? { ...exp, isFavorite: data.isFavorite } : exp
          )
        )
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error)
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-dream-500/30 border-t-dream-500 rounded-full animate-spin" />
      </div>
    )
  }

  const tierLimits = stats ? TIER_LIMITS[stats.subscriptionTier as SubscriptionTier] : TIER_LIMITS.FREE

  return (
    <>
      <DisclaimerModal isOpen={showDisclaimer} onAccept={handleAcceptDisclaimer} />

      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <header className="flex items-center justify-between mb-8">
            <Link href="/" className="text-2xl font-display font-bold gradient-text">
              DreamSeed
            </Link>
            <div className="flex items-center space-x-4">
              <Link
                href="/pricing"
                className="text-gray-400 hover:text-white transition-colors"
              >
                Upgrade
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="text-gray-400 hover:text-white transition-colors"
              >
                Sign Out
              </button>
            </div>
          </header>

          {/* Stats */}
          {stats && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
            >
              <div className="dream-card">
                <h3 className="text-gray-400 text-sm mb-1">Plan</h3>
                <p className="text-xl font-semibold text-dream-400">
                  {stats.subscriptionTier}
                </p>
              </div>
              <div className="dream-card">
                <h3 className="text-gray-400 text-sm mb-1">Generations Left</h3>
                <p className="text-xl font-semibold">
                  {stats.remainingGenerations} / {tierLimits.generationsPerMonth}
                </p>
              </div>
              <div className="dream-card">
                <h3 className="text-gray-400 text-sm mb-1">Max Duration</h3>
                <p className="text-xl font-semibold">
                  {formatDuration(tierLimits.maxDuration)}
                </p>
              </div>
            </motion.div>
          )}

          {/* Success/Error Messages */}
          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl p-4 mb-6"
              >
                {success}
              </motion.div>
            )}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4 mb-6"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tabs */}
          <div className="flex space-x-4 mb-6">
            {(['generate', 'history', 'favorites'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === tab
                    ? 'bg-dream-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'generate' && (
              <motion.div
                key="generate"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="dream-card"
              >
                <h2 className="text-2xl font-display font-bold mb-6 gradient-text">
                  Create Your Dream Experience
                </h2>

                <form onSubmit={handleGenerate} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      I want to dream about...
                    </label>
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="dream-input min-h-[120px] resize-none"
                      placeholder="flying through clouds at sunset... exploring an ancient forest... floating in space among the stars..."
                      maxLength={500}
                      required
                    />
                    <p className="text-gray-500 text-sm mt-1">
                      {prompt.length}/500 characters
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={generating || !prompt.trim() || (stats?.remainingGenerations === 0)}
                    className="dream-button w-full"
                  >
                    {generating ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Generating Experience...
                      </span>
                    ) : stats?.remainingGenerations === 0 ? (
                      'No Generations Left - Upgrade Plan'
                    ) : (
                      'Generate Experience'
                    )}
                  </button>
                </form>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <h2 className="text-2xl font-display font-bold mb-6 gradient-text">
                  Your Experiences
                </h2>

                {experiences.length === 0 ? (
                  <div className="dream-card text-center py-12">
                    <p className="text-gray-400">
                      No experiences yet. Create your first one!
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {experiences.map((exp) => (
                      <motion.div
                        key={exp.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="dream-card flex items-center justify-between"
                      >
                        <div>
                          <h3 className="font-semibold text-white mb-1">
                            {exp.categoryName}
                          </h3>
                          <p className="text-gray-400 text-sm mb-2">
                            "{exp.prompt}"
                          </p>
                          <p className="text-gray-500 text-xs">
                            {formatDate(exp.createdAt)} • {formatDuration(exp.duration)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => handleToggleFavorite(exp.id)}
                            className={`p-2 rounded-lg transition-colors ${
                              exp.isFavorite
                                ? 'text-yellow-400 bg-yellow-400/10'
                                : 'text-gray-400 hover:text-yellow-400'
                            }`}
                          >
                            {exp.isFavorite ? '★' : '☆'}
                          </button>
                          <button
                            onClick={() => router.push(`/experience/${exp.id}`)}
                            className="dream-button text-sm"
                          >
                            Replay
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'favorites' && (
              <motion.div
                key="favorites"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <h2 className="text-2xl font-display font-bold mb-6 gradient-text">
                  Favorite Experiences
                </h2>

                {experiences.filter((e) => e.isFavorite).length === 0 ? (
                  <div className="dream-card text-center py-12">
                    <p className="text-gray-400">
                      No favorites yet. Mark experiences as favorites to see them here.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {experiences
                      .filter((e) => e.isFavorite)
                      .map((exp) => (
                        <motion.div
                          key={exp.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="dream-card flex items-center justify-between"
                        >
                          <div>
                            <h3 className="font-semibold text-white mb-1">
                              {exp.categoryName}
                            </h3>
                            <p className="text-gray-400 text-sm mb-2">
                              "{exp.prompt}"
                            </p>
                            <p className="text-gray-500 text-xs">
                              {formatDate(exp.createdAt)} • {formatDuration(exp.duration)}
                            </p>
                          </div>
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={() => handleToggleFavorite(exp.id)}
                              className="p-2 rounded-lg text-yellow-400 bg-yellow-400/10"
                            >
                              ★
                            </button>
                            <button
                              onClick={() => router.push(`/experience/${exp.id}`)}
                              className="dream-button text-sm"
                            >
                              Replay
                            </button>
                          </div>
                        </motion.div>
                      ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  )
}
