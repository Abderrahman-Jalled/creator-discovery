import { supabaseAdmin } from '@/lib/supabase/admin'
import { ParsedFilters } from '@/lib/ai/parse-query'
import { CreatorSearchResult } from '@/lib/types'

export async function searchCreators(
  filters: ParsedFilters,
  page: number = 1,
  pageSize: number = 20,
  userId?: string
): Promise<{ creators: CreatorSearchResult[]; total: number }> {
  let query = supabaseAdmin
    .from('creators')
    .select('*', { count: 'exact' })
    .gte('data_quality_score', 40)

  // Apply filters
  if (filters.niches && filters.niches.length > 0) {
    query = query.in('primary_niche', filters.niches)
  }

  if (filters.countries && filters.countries.length > 0) {
    query = query.in('country', filters.countries)
  }

  if (filters.platforms && filters.platforms.length > 0) {
    query = query.in('primary_platform', filters.platforms)
  }

  if (filters.follower_min) {
    query = query.gte('max_followers', filters.follower_min)
  }

  if (filters.follower_max) {
    query = query.lte('max_followers', filters.follower_max)
  }

  if (filters.engagement_min) {
    query = query.gte('avg_engagement_rate', filters.engagement_min)
  }

  if (filters.languages && filters.languages.length > 0) {
    query = query.overlaps('languages', filters.languages)
  }

  if (filters.text_search) {
    query = query.textSearch('fts', filters.text_search, { type: 'websearch' })
  }

  // Sorting
  switch (filters.sort_by) {
    case 'followers_asc':
      query = query.order('max_followers', { ascending: true })
      break
    case 'engagement_desc':
      query = query.order('avg_engagement_rate', { ascending: false, nullsFirst: false })
      break
    case 'followers_desc':
    default:
      query = query.order('max_followers', { ascending: false })
      break
  }

  // Pagination
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  query = query.range(from, to)

  const { data, error, count } = await query

  if (error) {
    console.error('Search error:', error)
    throw new Error('Failed to search creators')
  }

  // Get unlocked creator IDs for this user
  let unlockedIds: Set<string> = new Set()
  if (userId) {
    const { data: unlocked } = await supabaseAdmin
      .from('p1_unlocked_creators')
      .select('creator_id')
      .eq('user_id', userId)

    if (unlocked) {
      unlockedIds = new Set(unlocked.map((u) => u.creator_id))
    }
  }

  // Strip contact info from non-unlocked creators
  const creators: CreatorSearchResult[] = (data || []).map((creator) => {
    const isUnlocked = unlockedIds.has(creator.id)
    const { email, whatsapp, phone, website_url, linktree_url, ...rest } = creator
    return {
      ...rest,
      is_unlocked: isUnlocked,
      ...(isUnlocked ? { email, whatsapp, phone, website_url, linktree_url } : {}),
    }
  })

  return { creators, total: count || 0 }
}
