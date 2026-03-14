'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'
import { useRouter } from 'next/navigation'

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '',
    credits: 5,
    description: 'Try it out',
    features: [
      '5 creator lookups included',
      'Natural language search',
      'All countries & niches',
      'Creator profiles with stats',
    ],
    cta: 'Get Started',
    popular: false,
  },
  {
    id: 'pack_50',
    name: 'Starter',
    price: '$25',
    period: '',
    credits: 50,
    description: '50 credits ($0.50/each)',
    features: [
      '50 creator lookups',
      'Everything in Free',
      'CSV export',
      'API access (MCP & GPT)',
    ],
    cta: 'Buy Credits',
    popular: false,
  },
  {
    id: 'pack_200',
    name: 'Growth',
    price: '$80',
    period: '',
    credits: 200,
    description: '200 credits ($0.40/each)',
    features: [
      '200 creator lookups',
      'Everything in Starter',
      'Saved searches',
      'Priority support',
    ],
    cta: 'Buy Credits',
    popular: true,
  },
  {
    id: 'pack_500',
    name: 'Agency',
    price: '$200',
    period: '',
    credits: 500,
    description: '500 credits ($0.40/each)',
    features: [
      '500 creator lookups',
      'Everything in Growth',
      'Bulk export',
      'Dedicated support',
    ],
    cta: 'Buy Credits',
    popular: false,
  },
  {
    id: 'unlimited_monthly',
    name: 'Unlimited',
    price: '$149',
    period: '/month',
    credits: -1,
    description: 'Unlimited lookups',
    features: [
      'Unlimited creator lookups',
      'Everything in Agency',
      'No credit limits',
      'Cancel anytime',
    ],
    cta: 'Subscribe',
    popular: false,
  },
]

export default function PricingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  const handlePurchase = async (packId: string) => {
    if (packId === 'free') {
      router.push('/signup')
      return
    }

    setLoading(packId)
    try {
      const res = await fetch('/api/credits/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packId }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else if (data.error) {
        alert(data.error)
      }
    } catch {
      alert('Something went wrong. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900">Simple pricing, powerful results</h1>
          <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
            Search is always free. You only pay when you unlock a creator&apos;s contact information.
            Each unlock costs 1 credit.
          </p>
        </div>

        <div className="grid md:grid-cols-5 gap-4 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-2xl p-6 flex flex-col ${
                plan.popular
                  ? 'bg-indigo-600 text-white shadow-xl ring-4 ring-indigo-600 ring-offset-2'
                  : 'bg-white border border-gray-200'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-indigo-500 text-white text-xs font-semibold rounded-full">
                  Most Popular
                </div>
              )}
              <div>
                <h3 className={`font-semibold text-lg ${plan.popular ? 'text-white' : 'text-gray-900'}`}>{plan.name}</h3>
                <div className="mt-2">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  {plan.period && <span className={`text-sm ${plan.popular ? 'text-indigo-200' : 'text-gray-500'}`}>{plan.period}</span>}
                </div>
                <p className={`text-sm mt-1 ${plan.popular ? 'text-indigo-200' : 'text-gray-500'}`}>{plan.description}</p>
              </div>

              <ul className="mt-6 space-y-2.5 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.popular ? 'text-indigo-300' : 'text-indigo-500'}`} />
                    <span className={plan.popular ? 'text-indigo-100' : 'text-gray-600'}>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="mt-6 w-full"
                variant={plan.popular ? 'secondary' : 'primary'}
                onClick={() => handlePurchase(plan.id)}
                loading={loading === plan.id}
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
