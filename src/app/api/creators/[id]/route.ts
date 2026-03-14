import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { getUserByAuthId, getUserByApiKey } from '@/lib/credits'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check auth for unlocked status
    let userId: string | undefined
    const apiKey = request.headers.get('x-api-key') || request.headers.get('authorization')?.replace('Bearer ', '')

    if (apiKey) {
      const user = await getUserByApiKey(apiKey)
      if (user) userId = user.id
    } else {
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        try {
          const p1User = await getUserByAuthId(user.id)
          userId = p1User.id
        } catch {}
      }
    }

    const { data: creator, error } = await supabaseAdmin
      .from('creators')
      .select('*')
      .eq('id', id)
      .gte('data_quality_score', 40)
      .single()

    if (error || !creator) {
      return NextResponse.json({ error: 'Creator not found' }, { status: 404 })
    }

    // Check if unlocked
    let isUnlocked = false
    if (userId) {
      const { data: unlock } = await supabaseAdmin
        .from('p1_unlocked_creators')
        .select('id')
        .eq('user_id', userId)
        .eq('creator_id', id)
        .single()
      isUnlocked = !!unlock
    }

    // Strip contact info if not unlocked
    if (!isUnlocked) {
      const { email, whatsapp, phone, website_url, linktree_url, ...rest } = creator
      return NextResponse.json({ ...rest, is_unlocked: false })
    }

    return NextResponse.json({ ...creator, is_unlocked: true })
  } catch (error) {
    console.error('Get creator error:', error)
    return NextResponse.json({ error: 'Failed to get creator' }, { status: 500 })
  }
}
