import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserByAuthId, getUserByApiKey, checkCredits } from '@/lib/credits'

export async function GET(request: NextRequest) {
  try {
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

    const credits = await checkCredits(userId)
    return NextResponse.json(credits)
  } catch (error) {
    console.error('Credits error:', error)
    return NextResponse.json({ error: 'Failed to get credits' }, { status: 500 })
  }
}
