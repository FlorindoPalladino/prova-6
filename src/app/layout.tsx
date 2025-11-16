import type { Metadata } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
})

export const metadata: Metadata = {
  title: 'DreamSeed - Immersive Pre-Sleep Experiences',
  description: 'Generate personalized audio-visual experiences to inspire your dreams',
  keywords: ['dreams', 'sleep', 'relaxation', 'immersive', 'audio-visual', 'meditation'],
  authors: [{ name: 'DreamSeed' }],
  openGraph: {
    title: 'DreamSeed - Immersive Pre-Sleep Experiences',
    description: 'Generate personalized audio-visual experiences to inspire your dreams',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
