import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-02-25.clover',
  typescript: true,
})

export const CREDIT_PACKS = [
  { id: 'pack_50', name: '50 Credits', credits: 50, price: 2500, priceDisplay: '$25' },
  { id: 'pack_200', name: '200 Credits', credits: 200, price: 8000, priceDisplay: '$80' },
  { id: 'pack_500', name: '500 Credits', credits: 500, price: 20000, priceDisplay: '$200' },
] as const

export const UNLIMITED_PLAN = {
  id: 'unlimited_monthly',
  name: 'Unlimited Monthly',
  price: 14900,
  priceDisplay: '$149/mo',
} as const
