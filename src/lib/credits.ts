import { supabaseAdmin } from '@/lib/supabase/admin'

export async function getUserByAuthId(authId: string) {
  const { data, error } = await supabaseAdmin
    .from('p1_users')
    .select('*')
    .eq('supabase_auth_id', authId)
    .single()

  if (error) throw new Error('User not found')
  return data
}

export async function getUserByApiKey(apiKey: string) {
  const { data, error } = await supabaseAdmin
    .from('p1_users')
    .select('*')
    .eq('api_key', apiKey)
    .single()

  if (error) return null
  return data
}

export async function checkCredits(userId: string): Promise<{ balance: number; canUnlock: boolean; plan: string }> {
  const { data: user } = await supabaseAdmin
    .from('p1_users')
    .select('credits_balance, subscription_status, subscription_expires_at')
    .eq('id', userId)
    .single()

  if (!user) throw new Error('User not found')

  const isUnlimited = user.subscription_status === 'unlimited' &&
    user.subscription_expires_at && new Date(user.subscription_expires_at) > new Date()

  return {
    balance: user.credits_balance,
    canUnlock: isUnlimited || user.credits_balance > 0,
    plan: user.subscription_status,
  }
}

export async function unlockCreator(userId: string, creatorId: string): Promise<{ success: boolean; error?: string }> {
  // Check if already unlocked
  const { data: existing } = await supabaseAdmin
    .from('p1_unlocked_creators')
    .select('id')
    .eq('user_id', userId)
    .eq('creator_id', creatorId)
    .single()

  if (existing) {
    return { success: true } // Already unlocked
  }

  // Check credits
  const credits = await checkCredits(userId)
  if (!credits.canUnlock) {
    return { success: false, error: 'Insufficient credits' }
  }

  // Check creator exists and has contact info
  const { data: creator } = await supabaseAdmin
    .from('creators')
    .select('has_contact_info, email, whatsapp, phone')
    .eq('id', creatorId)
    .single()

  if (!creator) {
    return { success: false, error: 'Creator not found' }
  }

  if (!creator.has_contact_info) {
    return { success: false, error: 'No contact info available for this creator' }
  }

  // Deduct credit (skip for unlimited users)
  if (credits.plan !== 'unlimited') {
    const { error: deductError } = await supabaseAdmin
      .from('p1_users')
      .update({ credits_balance: credits.balance - 1 })
      .eq('id', userId)
      .eq('credits_balance', credits.balance) // optimistic lock

    if (deductError) {
      return { success: false, error: 'Failed to deduct credit. Please try again.' }
    }
  }

  // Record transaction
  await supabaseAdmin.from('p1_credit_transactions').insert({
    user_id: userId,
    amount: -1,
    type: 'usage',
    description: `Unlocked creator contact info`,
    creator_id: creatorId,
  })

  // Record unlock
  await supabaseAdmin.from('p1_unlocked_creators').insert({
    user_id: userId,
    creator_id: creatorId,
  })

  return { success: true }
}

export async function addCredits(userId: string, amount: number, stripePaymentId?: string) {
  const { data: user } = await supabaseAdmin
    .from('p1_users')
    .select('credits_balance')
    .eq('id', userId)
    .single()

  if (!user) throw new Error('User not found')

  await supabaseAdmin
    .from('p1_users')
    .update({
      credits_balance: user.credits_balance + amount,
      total_credits_purchased: amount,
    })
    .eq('id', userId)

  await supabaseAdmin.from('p1_credit_transactions').insert({
    user_id: userId,
    amount,
    type: 'purchase',
    description: `Purchased ${amount} credits`,
    stripe_payment_id: stripePaymentId,
  })
}
