import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserByAuthId, getUserByApiKey } from '@/lib/credits'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try {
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

    const body = await request.json()
    const { creator_ids } = body

    // Get unlocked creators
    const { data: unlocked } = await supabaseAdmin
      .from('p1_unlocked_creators')
      .select('creator_id')
      .eq('user_id', userId)

    const unlockedIds = new Set((unlocked || []).map(u => u.creator_id))

    // Filter to only unlocked creators
    const idsToExport = creator_ids
      ? creator_ids.filter((id: string) => unlockedIds.has(id))
      : Array.from(unlockedIds)

    if (idsToExport.length === 0) {
      return NextResponse.json({ error: 'No unlocked creators to export' }, { status: 400 })
    }

    const { data: creators } = await supabaseAdmin
      .from('creators')
      .select('*')
      .in('id', idsToExport)

    if (!creators || creators.length === 0) {
      return NextResponse.json({ error: 'No creators found' }, { status: 404 })
    }

    // Build CSV
    const headers = ['Name', 'Username', 'Email', 'WhatsApp', 'Phone', 'Website', 'Country', 'Niche', 'Platform', 'Followers', 'Engagement Rate']
    const rows = creators.map(c => [
      c.display_name,
      c.username || '',
      c.email || '',
      c.whatsapp || '',
      c.phone || '',
      c.website_url || '',
      c.country_name || c.country || '',
      c.primary_niche || '',
      c.primary_platform || '',
      c.max_followers?.toString() || '',
      c.avg_engagement_rate?.toString() || '',
    ])

    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${(v || '').replace(/"/g, '""')}"`).join(','))].join('\n')

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="creators-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }
}
