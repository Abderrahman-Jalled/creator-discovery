export interface Creator {
  id: string
  display_name: string
  username: string | null
  bio: string | null
  profile_pic_url: string | null
  country: string | null
  country_name: string | null
  city: string | null
  languages: string[] | null
  primary_niche: string | null
  secondary_niches: string[] | null
  email: string | null
  whatsapp: string | null
  phone: string | null
  website_url: string | null
  linktree_url: string | null
  platforms: PlatformPresence[]
  total_followers: number
  max_followers: number
  primary_platform: string | null
  avg_engagement_rate: number | null
  data_sources: string[] | null
  data_quality_score: number
  has_verified_email: boolean
  has_contact_info: boolean
  created_at: string
  updated_at: string
  last_scraped_at: string | null
}

export interface PlatformPresence {
  platform: string
  username: string
  url: string
  followers: number
  engagement_rate: number | null
  avg_likes: number | null
  avg_comments: number | null
  avg_views: number | null
  last_updated: string
}

export interface CreatorSearchResult extends Omit<Creator, 'email' | 'whatsapp' | 'phone' | 'website_url' | 'linktree_url'> {
  is_unlocked?: boolean
}

export interface SearchFilters {
  niches?: string[]
  countries?: string[]
  platforms?: string[]
  follower_min?: number
  follower_max?: number
  engagement_min?: number
  languages?: string[]
  sort_by?: 'followers_desc' | 'followers_asc' | 'engagement_desc' | 'relevance'
}

export interface P1User {
  id: string
  email: string
  name: string | null
  company_name: string | null
  supabase_auth_id: string | null
  credits_balance: number
  total_credits_purchased: number
  stripe_customer_id: string | null
  subscription_status: 'free' | 'credits' | 'unlimited'
  subscription_expires_at: string | null
  api_key: string
  api_key_created_at: string
  created_at: string
}

export interface CreditTransaction {
  id: string
  user_id: string
  amount: number
  type: 'purchase' | 'usage' | 'free_grant' | 'refund'
  description: string | null
  stripe_payment_id: string | null
  creator_id: string | null
  created_at: string
}

export interface SavedSearch {
  id: string
  user_id: string
  name: string | null
  query_text: string
  filters: SearchFilters
  alert_enabled: boolean
  last_alert_at: string | null
  created_at: string
}
