import { NextRequest, NextResponse } from 'next/server'
import { parseSearchQuery } from '@/lib/ai/parse-query'
import { searchCreators } from '@/lib/search'
import { createClient } from '@/lib/supabase/server'
import { getUserByAuthId, getUserByApiKey } from '@/lib/credits'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { query, filters: manualFilters, page = 1, pageSize = 20 } = body

    // Auth: check API key or session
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

    // Parse natural language query or use manual filters
    let filters = manualFilters
    if (query && !manualFilters) {
      filters = await parseSearchQuery(query)
    }

    const results = await searchCreators(filters || {}, page, pageSize, userId)

    return NextResponse.json({
      ...results,
      filters, // Return parsed filters so UI can show them
      page,
      pageSize,
      totalPages: Math.ceil(results.total / pageSize),
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
