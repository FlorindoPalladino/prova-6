'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useSession } from 'next-auth/react'

export default function HomePage() {
  const { data: session } = useSession()

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 p-4 md:p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-display font-bold gradient-text"
          >
            DreamSeed
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-6"
          >
            <Link
              href="/pricing"
              className="text-gray-400 hover:text-white transition-colors"
            >
              Pricing
            </Link>
            {session ? (
              <Link href="/dashboard" className="dream-button text-sm">
                Dashboard
              </Link>
            ) : (
              <Link href="/auth/signin" className="dream-button text-sm">
                Sign In
              </Link>
            )}
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-dream-500/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow animation-delay-200" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-dream-600/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl lg:text-8xl font-display font-bold mb-6"
          >
            <span className="gradient-text">Seed Your Dreams</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto"
          >
            Generate personalized audio-visual experiences that inspire your
            imagination before sleep. Tell us what you want to dream, and we'll
            create a synesthetic journey just for you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6"
          >
            <Link
              href={session ? '/dashboard' : '/auth/signup'}
              className="dream-button text-lg px-8 py-4 animate-glow"
            >
              Start Your Journey
            </Link>
            <Link
              href="/pricing"
              className="text-gray-400 hover:text-white transition-colors underline underline-offset-4"
            >
              View Pricing
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 rounded-full border-2 border-gray-600 flex justify-center">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-2 h-2 bg-dream-400 rounded-full mt-2"
            />
          </div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-display font-bold text-center mb-16 gradient-text"
          >
            How It Works
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Describe Your Dream',
                description:
                  'Tell us what you want to dream about. Flying through clouds, exploring ancient forests, or floating in cosmic space.',
              },
              {
                step: '02',
                title: 'AI Generation',
                description:
                  'Our AI analyzes your desire and generates a synchronized audio-visual experience tailored to your imagination.',
              },
              {
                step: '03',
                title: 'Immerse Yourself',
                description:
                  'Enter the fullscreen experience before sleep. Let the sounds and visuals guide your pre-sleep imagination.',
              },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="dream-card text-center"
              >
                <div className="text-5xl font-display font-bold text-dream-500/30 mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-gray-400">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dream Categories */}
      <section className="py-24 px-4 bg-cosmic-800/20">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-display font-bold text-center mb-16 gradient-text"
          >
            Dream Categories
          </motion.h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'Flight', icon: '✈️', color: 'from-blue-400 to-cyan-400' },
              { name: 'Love', icon: '💜', color: 'from-pink-400 to-rose-400' },
              { name: 'Adventure', icon: '🌲', color: 'from-green-400 to-emerald-400' },
              { name: 'Cosmic', icon: '🌌', color: 'from-purple-400 to-violet-400' },
              { name: 'Nature', icon: '🌊', color: 'from-teal-400 to-cyan-400' },
              { name: 'Energy', icon: '⚡', color: 'from-orange-400 to-amber-400' },
              { name: 'Sensual', icon: '🌹', color: 'from-red-400 to-pink-400' },
              { name: 'More...', icon: '✨', color: 'from-dream-400 to-purple-400' },
            ].map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="glass-effect p-6 text-center cursor-pointer"
              >
                <div className="text-3xl mb-2">{category.icon}</div>
                <div className={`font-semibold bg-gradient-to-r ${category.color} bg-clip-text text-transparent`}>
                  {category.name}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial / Quote */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.blockquote
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-2xl md:text-3xl font-display italic text-gray-300 mb-8"
          >
            "Dreams are the touchstones of our characters."
          </motion.blockquote>
          <motion.cite
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-gray-500 not-italic"
          >
            — Henry David Thoreau
          </motion.cite>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="dream-card text-center py-12"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 gradient-text">
              Ready to Dream?
            </h2>
            <p className="text-gray-400 mb-8 max-w-xl mx-auto">
              Start with 3 free experiences. No credit card required.
            </p>
            <Link
              href={session ? '/dashboard' : '/auth/signup'}
              className="dream-button text-lg px-8 py-4"
            >
              Create Free Account
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-display font-bold gradient-text mb-4">
                DreamSeed
              </h3>
              <p className="text-gray-500 text-sm">
                Immersive pre-sleep audio-visual experiences to inspire your dreams.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Links</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <Link href="/pricing" className="hover:text-white transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/auth/signin" className="hover:text-white transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/auth/signup" className="hover:text-white transition-colors">
                    Sign Up
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="border-t border-white/10 pt-8">
            <p className="text-gray-500 text-xs leading-relaxed">
              <strong>Disclaimer:</strong> DreamSeed is a relaxation and pre-sleep imaginative
              stimulation platform. It is not a medical device. We do not guarantee the ability
              to influence the content of your dreams. Results vary between individuals. Do not
              use while driving or operating machinery. Consult a healthcare professional for
              sleep disorders.
            </p>
          </div>

          <div className="mt-8 text-center text-gray-600 text-sm">
            © {new Date().getFullYear()} DreamSeed. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
