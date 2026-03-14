import { supabaseAdmin } from '@/lib/supabase/admin'

const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3'

const MENA_COUNTRIES = ['TN', 'MA', 'EG', 'NG', 'AE', 'SA', 'DZ', 'KE', 'ZA', 'GH', 'SN', 'LY', 'IQ', 'JO', 'LB', 'QA', 'BH', 'OM', 'KW']

const NICHES = ['beauty', 'tech', 'food', 'fitness', 'fashion', 'comedy', 'education', 'lifestyle', 'travel', 'gaming']

const COUNTRY_NAMES: Record<string, string> = {
  TN: 'Tunisia', MA: 'Morocco', EG: 'Egypt', NG: 'Nigeria', AE: 'UAE',
  SA: 'Saudi Arabia', DZ: 'Algeria', KE: 'Kenya', ZA: 'South Africa',
  GH: 'Ghana', SN: 'Senegal', LY: 'Libya', IQ: 'Iraq', JO: 'Jordan',
  LB: 'Lebanon', QA: 'Qatar', BH: 'Bahrain', OM: 'Oman', KW: 'Kuwait',
}

interface YouTubeChannel {
  id: string
  snippet: {
    title: string
    description: string
    customUrl?: string
    thumbnails: { high?: { url: string } }
    country?: string
  }
  statistics: {
    subscriberCount: string
    viewCount: string
    videoCount: string
  }
  brandingSettings?: {
    channel?: {
      keywords?: string
    }
  }
}

async function youtubeApi(endpoint: string, params: Record<string, string>) {
  const url = new URL(`${YOUTUBE_API_BASE}/${endpoint}`)
  url.searchParams.set('key', process.env.YOUTUBE_API_KEY!)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))

  const res = await fetch(url.toString())
  if (!res.ok) {
    const error = await res.text()
    throw new Error(`YouTube API error: ${res.status} - ${error}`)
  }
  return res.json()
}

function extractEmailFromText(text: string): string | null {
  const emailRegex = /[\w.+-]+@[\w-]+\.[\w.]+/g
  const matches = text.match(emailRegex)
  if (!matches) return null
  // Filter out common non-personal emails
  const filtered = matches.filter(e =>
    !e.includes('example.com') &&
    !e.includes('youtube.com') &&
    !e.includes('google.com')
  )
  return filtered[0] || null
}

function inferNiche(description: string, keywords: string = ''): string {
  const text = `${description} ${keywords}`.toLowerCase()
  const nicheKeywords: Record<string, string[]> = {
    beauty: ['beauty', 'makeup', 'skincare', 'cosmetics', 'hair', 'nail'],
    tech: ['tech', 'technology', 'gadget', 'phone', 'computer', 'software', 'coding', 'programming'],
    food: ['food', 'cook', 'recipe', 'chef', 'restaurant', 'eat', 'cuisine', 'kitchen'],
    fitness: ['fitness', 'gym', 'workout', 'exercise', 'health', 'muscle', 'training'],
    fashion: ['fashion', 'style', 'outfit', 'clothing', 'wear', 'dress'],
    comedy: ['comedy', 'funny', 'humor', 'laugh', 'joke', 'sketch', 'prank'],
    education: ['education', 'learn', 'tutorial', 'course', 'teach', 'study', 'school'],
    lifestyle: ['lifestyle', 'vlog', 'daily', 'life', 'routine', 'day in'],
    travel: ['travel', 'trip', 'adventure', 'explore', 'tourism', 'destination'],
    gaming: ['gaming', 'game', 'gamer', 'play', 'stream', 'esports'],
  }

  let bestNiche = 'lifestyle'
  let bestScore = 0

  for (const [niche, words] of Object.entries(nicheKeywords)) {
    const score = words.filter(w => text.includes(w)).length
    if (score > bestScore) {
      bestScore = score
      bestNiche = niche
    }
  }

  return bestNiche
}

function calculateDataQualityScore(creator: {
  display_name: string | null
  profile_pic_url: string | null
  bio: string | null
  platforms: unknown[]
  email: string | null
  whatsapp: string | null
  phone: string | null
  avg_engagement_rate: number | null
  last_scraped_at: string | null
}): number {
  let score = 0
  if (creator.display_name) score += 10
  if (creator.profile_pic_url) score += 5
  if (creator.bio) score += 10
  if (creator.platforms && creator.platforms.length > 0) score += 15
  if (creator.platforms && creator.platforms.length > 1) score += 10
  if (creator.email) score += 20
  if (creator.whatsapp || creator.phone) score += 10
  if (creator.avg_engagement_rate) score += 10
  if (creator.last_scraped_at) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    if (new Date(creator.last_scraped_at) > thirtyDaysAgo) score += 10
  }
  return score
}

export async function scrapeYouTubeCreators(
  country: string,
  niche: string,
  maxResults: number = 50
): Promise<number> {
  // Create scrape job record
  const { data: job } = await supabaseAdmin
    .from('scrape_jobs')
    .insert({
      source: 'youtube_api',
      query_params: { country, niche, maxResults },
      status: 'running',
      started_at: new Date().toISOString(),
    })
    .select()
    .single()

  try {
    // Search for channels
    const searchResult = await youtubeApi('search', {
      part: 'snippet',
      type: 'channel',
      regionCode: country,
      q: niche,
      maxResults: maxResults.toString(),
      order: 'relevance',
    })

    if (!searchResult.items || searchResult.items.length === 0) {
      await supabaseAdmin
        .from('scrape_jobs')
        .update({ status: 'completed', results_count: 0, completed_at: new Date().toISOString() })
        .eq('id', job!.id)
      return 0
    }

    // Get detailed channel info
    const channelIds = searchResult.items.map((item: { snippet: { channelId: string } }) => item.snippet.channelId).join(',')
    const channelsResult = await youtubeApi('channels', {
      part: 'snippet,statistics,brandingSettings',
      id: channelIds,
    })

    let createdCount = 0

    for (const channel of channelsResult.items as YouTubeChannel[]) {
      const subscribers = parseInt(channel.statistics.subscriberCount) || 0
      if (subscribers < 1000) continue // Skip very small channels

      const email = extractEmailFromText(channel.snippet.description)
      const inferredNiche = inferNiche(
        channel.snippet.description,
        channel.brandingSettings?.channel?.keywords
      )
      const channelCountry = channel.snippet.country || country

      const platformData = {
        platform: 'youtube',
        username: channel.snippet.customUrl?.replace('@', '') || channel.id,
        url: `https://youtube.com/channel/${channel.id}`,
        followers: subscribers,
        engagement_rate: null,
        avg_likes: null,
        avg_comments: null,
        avg_views: null,
        last_updated: new Date().toISOString().split('T')[0],
      }

      const creatorData = {
        display_name: channel.snippet.title,
        username: channel.snippet.customUrl?.replace('@', '') || null,
        bio: channel.snippet.description?.slice(0, 1000) || null,
        profile_pic_url: channel.snippet.thumbnails?.high?.url || null,
        country: channelCountry,
        country_name: COUNTRY_NAMES[channelCountry] || channelCountry,
        primary_niche: inferredNiche,
        email,
        whatsapp: null as string | null,
        phone: null as string | null,
        platforms: [platformData] as unknown[],
        total_followers: subscribers,
        max_followers: subscribers,
        primary_platform: 'youtube',
        avg_engagement_rate: null as number | null,
        has_contact_info: !!email,
        has_verified_email: false,
        data_sources: ['youtube_api'],
        last_scraped_at: new Date().toISOString(),
        data_quality_score: 0,
      }

      // Calculate quality score
      creatorData.data_quality_score = calculateDataQualityScore(creatorData)

      // Upsert: check if creator already exists by youtube username
      const { data: existing } = await supabaseAdmin
        .from('creators')
        .select('id, platforms, data_sources')
        .eq('username', creatorData.username)
        .eq('primary_platform', 'youtube')
        .single()

      if (existing) {
        // Update existing
        await supabaseAdmin
          .from('creators')
          .update({
            ...creatorData,
            platforms: creatorData.platforms,
            data_sources: [...new Set([...(existing.data_sources || []), 'youtube_api'])],
          })
          .eq('id', existing.id)
      } else {
        // Insert new
        await supabaseAdmin.from('creators').insert(creatorData)
        createdCount++
      }
    }

    // Update job status
    await supabaseAdmin
      .from('scrape_jobs')
      .update({
        status: 'completed',
        results_count: createdCount,
        completed_at: new Date().toISOString(),
      })
      .eq('id', job!.id)

    return createdCount
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    await supabaseAdmin
      .from('scrape_jobs')
      .update({
        status: 'failed',
        error_message: errorMessage,
        completed_at: new Date().toISOString(),
      })
      .eq('id', job!.id)
    throw error
  }
}

// Run a daily scrape rotation across countries and niches
export async function runDailyScrape() {
  const today = new Date()
  const dayIndex = today.getDate() % MENA_COUNTRIES.length

  // Each day, scrape 2 countries × all niches = 20 API calls = 2000 quota units
  const countriesToScrape = [
    MENA_COUNTRIES[dayIndex],
    MENA_COUNTRIES[(dayIndex + 1) % MENA_COUNTRIES.length],
  ]

  const results: { country: string; niche: string; count: number }[] = []

  for (const country of countriesToScrape) {
    for (const niche of NICHES) {
      try {
        const count = await scrapeYouTubeCreators(country, niche, 50)
        results.push({ country, niche, count })
        // Small delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 1000))
      } catch (error) {
        console.error(`Failed to scrape ${country}/${niche}:`, error)
        results.push({ country, niche, count: 0 })
      }
    }
  }

  return results
}
