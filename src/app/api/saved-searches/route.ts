import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserByAuthId } from '@/lib/credits'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const p1User = await getUserByAuthId(user.id)
    const { data } = await supabaseAdmin
      .from('p1_saved_searches')
      .select('*')
      .eq('user_id', p1User.id)
      .order('created_at', { ascending: false })

    return NextResponse.json({ searches: data || [] })
  } catch (error) {
    console.error('Saved searches error:', error)
    return NextResponse.json({ error: 'Failed to get saved searches' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const p1User = await getUserByAuthId(user.id)
    const body = await request.json()
    const { name, query_text, filters } = body

    const { data, error } = await supabaseAdmin
      .from('p1_saved_searches')
      .insert({
        user_id: p1User.id,
        name,
        query_text,
        filters,
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Save search error:', error)
    return NextResponse.json({ error: 'Failed to save search' }, { status: 500 })
  }
}
