import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserByAuthId } from '@/lib/credits'
import { stripe, CREDIT_PACKS, UNLIMITED_PLAN } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const p1User = await getUserByAuthId(user.id)
    const body = await request.json()
    const { packId } = body

    // Get or create Stripe customer
    let customerId = p1User.stripe_customer_id
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: p1User.email,
        metadata: { p1_user_id: p1User.id },
      })
      customerId = customer.id
      await supabaseAdmin
        .from('p1_users')
        .update({ stripe_customer_id: customerId })
        .eq('id', p1User.id)
    }

    // Find the pack
    const pack = CREDIT_PACKS.find(p => p.id === packId)
    const isUnlimited = packId === 'unlimited_monthly'

    if (!pack && !isUnlimited) {
      return NextResponse.json({ error: 'Invalid pack' }, { status: 400 })
    }

    if (isUnlimited) {
      // Create subscription checkout
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: 'subscription',
        line_items: [{
          price_data: {
            currency: 'usd',
            recurring: { interval: 'month' },
            product_data: { name: UNLIMITED_PLAN.name },
            unit_amount: UNLIMITED_PLAN.price,
          },
          quantity: 1,
        }],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
        metadata: { p1_user_id: p1User.id, type: 'unlimited' },
      })
      return NextResponse.json({ url: session.url })
    }

    // Create one-time payment checkout for credit pack
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'payment',
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: pack!.name },
          unit_amount: pack!.price,
        },
        quantity: 1,
      }],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
      metadata: { p1_user_id: p1User.id, type: 'credits', credits: pack!.credits.toString() },
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Purchase error:', error)
    return NextResponse.json({ error: 'Purchase failed' }, { status: 500 })
  }
}
