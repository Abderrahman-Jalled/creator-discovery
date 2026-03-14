import { supabaseAdmin } from '@/lib/supabase/admin'

const LINKTREE_PATTERNS = [
  /linktr\.ee\/[\w.-]+/,
  /beacons\.ai\/[\w.-]+/,
  /stan\.store\/[\w.-]+/,
  /bio\.link\/[\w.-]+/,
  /tap\.bio\/[\w.-]+/,
]

function extractLinksFromBio(bio: string): { linktree?: string; email?: string; whatsapp?: string; phone?: string; website?: string } {
  const result: { linktree?: string; email?: string; whatsapp?: string; phone?: string; website?: string } = {}

  // Extract link tree URLs
  for (const pattern of LINKTREE_PATTERNS) {
    const match = bio.match(pattern)
    if (match) {
      result.linktree = `https://${match[0]}`
      break
    }
  }

  // Extract email
  const emailMatch = bio.match(/[\w.+-]+@[\w-]+\.[\w.]+/)
  if (emailMatch) {
    result.email = emailMatch[0]
  }

  // Extract WhatsApp/phone numbers
  const phoneMatch = bio.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)
  if (phoneMatch) {
    result.phone = phoneMatch[0]
  }

  // Extract website URLs (not social media)
  const urlMatch = bio.match(/https?:\/\/(?!(?:www\.)?(?:instagram|tiktok|youtube|twitter|facebook|linkedin)\.com)[\w.-]+\.[\w]{2,}[^\s]*/i)
  if (urlMatch) {
    result.website = urlMatch[0]
  }

  return result
}

async function scrapeLinktreePage(url: string): Promise<{ email?: string; whatsapp?: string; links: string[] }> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CreatorDiscoveryBot/1.0)' },
    })

    if (!res.ok) return { links: [] }

    const html = await res.text()
    const result: { email?: string; whatsapp?: string; links: string[] } = { links: [] }

    // Extract emails from page
    const emails = html.match(/[\w.+-]+@[\w-]+\.[\w.]+/g)
    if (emails) {
      const filtered = emails.filter(e =>
        !e.includes('example.com') && !e.includes('linktree.com')
      )
      if (filtered.length > 0) result.email = filtered[0]
    }

    // Extract WhatsApp links
    const waMatch = html.match(/wa\.me\/(\+?\d+)/)
    if (waMatch) result.whatsapp = waMatch[1]

    // Extract all links
    const linkMatches = html.matchAll(/href="(https?:\/\/[^"]+)"/g)
    for (const match of linkMatches) {
      result.links.push(match[1])
    }

    return result
  } catch {
    return { links: [] }
  }
}

export async function enrichCreatorContactInfo(creatorId: string): Promise<boolean> {
  const { data: creator } = await supabaseAdmin
    .from('creators')
    .select('*')
    .eq('id', creatorId)
    .single()

  if (!creator) return false

  const updates: Record<string, unknown> = {}

  // Extract from bio
  if (creator.bio) {
    const bioLinks = extractLinksFromBio(creator.bio)
    if (bioLinks.email && !creator.email) updates.email = bioLinks.email
    if (bioLinks.whatsapp && !creator.whatsapp) updates.whatsapp = bioLinks.whatsapp
    if (bioLinks.phone && !creator.phone) updates.phone = bioLinks.phone
    if (bioLinks.website && !creator.website_url) updates.website_url = bioLinks.website
    if (bioLinks.linktree && !creator.linktree_url) updates.linktree_url = bioLinks.linktree
  }

  // Scrape linktree page if available
  const linktreeUrl = (updates.linktree_url as string) || creator.linktree_url
  if (linktreeUrl) {
    const linktreeData = await scrapeLinktreePage(linktreeUrl)
    if (linktreeData.email && !updates.email && !creator.email) updates.email = linktreeData.email
    if (linktreeData.whatsapp && !updates.whatsapp && !creator.whatsapp) updates.whatsapp = linktreeData.whatsapp
  }

  if (Object.keys(updates).length > 0) {
    updates.has_contact_info = !!(updates.email || creator.email || updates.whatsapp || creator.whatsapp || updates.phone || creator.phone)

    await supabaseAdmin
      .from('creators')
      .update(updates)
      .eq('id', creatorId)

    return true
  }

  return false
}

// Batch enrich creators missing contact info
export async function batchEnrichContacts(limit: number = 100) {
  const { data: creators } = await supabaseAdmin
    .from('creators')
    .select('id')
    .eq('has_contact_info', false)
    .not('bio', 'is', null)
    .limit(limit)

  if (!creators) return 0

  let enriched = 0
  for (const creator of creators) {
    const success = await enrichCreatorContactInfo(creator.id)
    if (success) enriched++
    await new Promise(resolve => setTimeout(resolve, 500)) // Rate limit
  }

  return enriched
}
