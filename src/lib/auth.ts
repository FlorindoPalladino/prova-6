import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user || !user.hashedPassword) {
          throw new Error('Invalid credentials')
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.hashedPassword
        )

        if (!isPasswordValid) {
          throw new Error('Invalid credentials')
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          subscriptionTier: user.subscriptionTier,
          acceptedDisclaimer: user.acceptedDisclaimer,
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.subscriptionTier = (user as any).subscriptionTier
        token.acceptedDisclaimer = (user as any).acceptedDisclaimer
      }

      // Handle session updates
      if (trigger === 'update' && session) {
        if (session.subscriptionTier) {
          token.subscriptionTier = session.subscriptionTier
        }
        if (session.acceptedDisclaimer !== undefined) {
          token.acceptedDisclaimer = session.acceptedDisclaimer
        }
      }

      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.subscriptionTier = token.subscriptionTier as string
        session.user.acceptedDisclaimer = token.acceptedDisclaimer as boolean
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  secret: process.env.NEXTAUTH_SECRET,
}

// Extend NextAuth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      subscriptionTier: string
      acceptedDisclaimer: boolean
    }
  }

  interface User {
    subscriptionTier: string
    acceptedDisclaimer: boolean
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    subscriptionTier: string
    acceptedDisclaimer: boolean
  }
}
