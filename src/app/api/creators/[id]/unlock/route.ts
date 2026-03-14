import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserByAuthId, getUserByApiKey, unlockCreator } from '@/lib/credits'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: creatorId } = await params

    // Auth required
    let userId: string | undefined
    const apiKey = request.headers.get('x-api-key') || request.headers.get('authorization')?.replace('Bearer ', '')

    if (apiKey) {
      const user = await getUserByApiKey(apiKey)
      if (user) userId = user.id
    } else {
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const p1User = await getUserByAuthId(user.id)
        userId = p1User.id
      }
    }

    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const result = await unlockCreator(userId, creatorId)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    // Return the full creator with contact info
    const { data: creator } = await supabaseAdmin
      .from('creators')
      .select('*')
      .eq('id', creatorId)
      .single()

    return NextResponse.json({ ...creator, is_unlocked: true })
  } catch (error) {
    console.error('Unlock error:', error)
    return NextResponse.json({ error: 'Failed to unlock creator' }, { status: 500 })
  }
}
