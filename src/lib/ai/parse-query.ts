import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

export interface ParsedFilters {
  niches?: string[]
  countries?: string[]
  platforms?: string[]
  follower_min?: number
  follower_max?: number
  engagement_min?: number
  languages?: string[]
  sort_by?: string
  text_search?: string
}

const SYSTEM_PROMPT = `You are a search query parser for an influencer/creator discovery platform focused on MENA and Africa regions.

Parse the user's natural language search into a structured JSON filter object.

Available fields:
- niches: array of strings (beauty, tech, food, fitness, fashion, comedy, education, lifestyle, travel, gaming, music, business, health, parenting, automotive, sports, finance, art, photography, DIY)
- countries: array of ISO 2-letter codes. Map names/regions: "Tunisia"→"TN", "Morocco"→"MA", "Egypt"→"EG", "Nigeria"→"NG", "UAE"→"AE", "Saudi"→"SA", "Algeria"→"DZ", "Kenya"→"KE", "South Africa"→"ZA", "Ghana"→"GH", "Senegal"→"SN", "Libya"→"LY", "Iraq"→"IQ", "Jordan"→"JO", "Lebanon"→"LB", "Qatar"→"QA", "Bahrain"→"BH", "Oman"→"OM", "Kuwait"→"KW". "MENA" → all MENA codes. "North Africa" → TN,MA,DZ,EG,LY. "Gulf" → AE,SA,QA,BH,OM,KW. "West Africa" → NG,GH,SN. "East Africa" → KE,TZ,UG,ET.
- platforms: array of strings (instagram, tiktok, youtube, twitter, linkedin, facebook, snapchat)
- follower_min: integer
- follower_max: integer
- engagement_min: float (percentage, e.g. 3.0)
- languages: array of ISO codes (ar, fr, en, sw, ha, am)
- sort_by: string (followers_desc, followers_asc, engagement_desc, relevance)
- text_search: any remaining keywords that don't map to structured filters

Return ONLY valid JSON. If a field is not specified, omit it.

Examples:
"skincare creators in Tunisia" → {"niches":["beauty"],"countries":["TN"]}
"tech youtubers in the Gulf with over 100K subs" → {"niches":["tech"],"countries":["AE","SA","QA","BH","OM","KW"],"platforms":["youtube"],"follower_min":100000}
"food bloggers in Nigeria and Ghana, at least 5% engagement" → {"niches":["food"],"countries":["NG","GH"],"engagement_min":5.0}`

export async function parseSearchQuery(query: string): Promise<ParsedFilters> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 500,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: query }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return { text_search: query }
    }

    return JSON.parse(jsonMatch[0]) as ParsedFilters
  } catch (error) {
    console.error('Failed to parse search query:', error)
    return { text_search: query }
  }
}
