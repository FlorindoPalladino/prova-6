'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { PLANS } from '@/lib/stripe'
import { TIER_LIMITS } from '@/lib/dream-categories'

export default function PricingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (searchParams.get('payment') === 'cancelled') {
      setError('Payment was cancelled. You can try again anytime.')
    }
  }, [searchParams])

  const handleSubscribe = async (plan: 'PRO' | 'PREMIUM') => {
    if (!session) {
      router.push('/auth/signin?callbackUrl=/pricing')
      return
    }

    setLoading(plan)
    setError('')

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout')
      }

      // Redirect to Stripe Checkout
      window.location.href = data.url
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <Link href="/" className="text-2xl font-display font-bold gradient-text">
            DreamSeed
          </Link>
          <div className="flex items-center space-x-4">
            {session ? (
              <Link
                href="/dashboard"
                className="text-gray-400 hover:text-white transition-colors"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                href="/auth/signin"
                className="text-gray-400 hover:text-white transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4 gradient-text">
            Choose Your Dream Journey
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Unlock more experiences and longer sessions with our premium plans
          </p>
        </motion.div>

        {/* Error message */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-xl mx-auto mb-8 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4 text-center"
          >
            {error}
          </motion.div>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="dream-card relative"
          >
            <h3 className="text-xl font-display font-bold mb-2">Free</h3>
            <div className="mb-6">
              <span className="text-4xl font-bold">$0</span>
              <span className="text-gray-400">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {TIER_LIMITS.FREE.features.map((feature, i) => (
                <li key={i} className="flex items-center text-gray-300">
                  <span className="text-dream-400 mr-2">✓</span>
                  {feature}
                </li>
              ))}
              <li className="flex items-center text-gray-300">
                <span className="text-dream-400 mr-2">✓</span>
                {TIER_LIMITS.FREE.generationsPerMonth} experiences/month
              </li>
              <li className="flex items-center text-gray-300">
                <span className="text-dream-400 mr-2">✓</span>
                Up to 2 minute sessions
              </li>
            </ul>
            {session ? (
              <Link
                href="/dashboard"
                className="block w-full text-center py-3 rounded-xl border border-dream-500 text-dream-400 hover:bg-dream-500/10 transition-colors"
              >
                Current Plan
              </Link>
            ) : (
              <Link
                href="/auth/signup"
                className="block w-full text-center py-3 rounded-xl border border-dream-500 text-dream-400 hover:bg-dream-500/10 transition-colors"
              >
                Get Started
              </Link>
            )}
          </motion.div>

          {/* Pro Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="dream-card relative border-dream-500/50"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-dream-500 text-white text-sm font-semibold px-3 py-1 rounded-full">
              Popular
            </div>
            <h3 className="text-xl font-display font-bold mb-2">Pro</h3>
            <div className="mb-6">
              <span className="text-4xl font-bold">${PLANS.PRO.price}</span>
              <span className="text-gray-400">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {PLANS.PRO.features.map((feature, i) => (
                <li key={i} className="flex items-center text-gray-300">
                  <span className="text-dream-400 mr-2">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleSubscribe('PRO')}
              disabled={loading !== null}
              className="dream-button w-full"
            >
              {loading === 'PRO' ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </span>
              ) : (
                'Subscribe to Pro'
              )}
            </button>
          </motion.div>

          {/* Premium Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="dream-card relative"
          >
            <h3 className="text-xl font-display font-bold mb-2">Premium</h3>
            <div className="mb-6">
              <span className="text-4xl font-bold">${PLANS.PREMIUM.price}</span>
              <span className="text-gray-400">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {PLANS.PREMIUM.features.map((feature, i) => (
                <li key={i} className="flex items-center text-gray-300">
                  <span className="text-dream-400 mr-2">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleSubscribe('PREMIUM')}
              disabled={loading !== null}
              className="dream-button w-full"
            >
              {loading === 'PREMIUM' ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </span>
              ) : (
                'Subscribe to Premium'
              )}
            </button>
          </motion.div>
        </div>

        {/* FAQ */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-16 max-w-3xl mx-auto"
        >
          <h2 className="text-2xl font-display font-bold mb-8 text-center gradient-text">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div className="dream-card">
              <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
              <p className="text-gray-400 text-sm">
                Yes, you can cancel your subscription at any time. Your plan will remain
                active until the end of your billing period.
              </p>
            </div>
            <div className="dream-card">
              <h3 className="font-semibold mb-2">What happens to my experiences if I downgrade?</h3>
              <p className="text-gray-400 text-sm">
                All your experiences remain in your history. You'll just have access to fewer
                new generations per month.
              </p>
            </div>
            <div className="dream-card">
              <h3 className="font-semibold mb-2">Is there a free trial?</h3>
              <p className="text-gray-400 text-sm">
                The free plan gives you 3 experiences per month to try DreamSeed. Upgrade
                when you're ready for more.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
