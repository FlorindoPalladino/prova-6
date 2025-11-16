import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
})

export const PLANS = {
  PRO: {
    name: 'Pro',
    price: 9.99,
    priceId: process.env.STRIPE_PRO_PRICE_ID,
    features: [
      '30 experiences per month',
      'Up to 4 minute sessions',
      'High quality visuals',
      'Full history access',
      'Favorites system',
    ],
  },
  PREMIUM: {
    name: 'Premium',
    price: 19.99,
    priceId: process.env.STRIPE_PREMIUM_PRICE_ID,
    features: [
      '100 experiences per month',
      'Up to 5 minute sessions',
      'Ultra quality visuals',
      'Unlimited history',
      'Priority generation',
      'Early access to new features',
    ],
  },
}
