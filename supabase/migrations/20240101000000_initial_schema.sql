-- ============================================
-- SHARED: Creator profiles (the core asset)
-- ============================================
CREATE TABLE creators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Basic info
  display_name TEXT NOT NULL,
  username TEXT,
  bio TEXT,
  profile_pic_url TEXT,

  -- Location & language
  country TEXT,
  country_name TEXT,
  city TEXT,
  languages TEXT[],

  -- Niche / categories
  primary_niche TEXT,
  secondary_niches TEXT[],

  -- Contact info (the monetizable data)
  email TEXT,
  whatsapp TEXT,
  phone TEXT,
  website_url TEXT,
  linktree_url TEXT,

  -- Platform presence (JSONB for flexibility)
  platforms JSONB DEFAULT '[]',

  -- Aggregated stats
  total_followers INTEGER DEFAULT 0,
  max_followers INTEGER DEFAULT 0,
  primary_platform TEXT,
  avg_engagement_rate NUMERIC(5,2),

  -- Data sourcing
  data_sources TEXT[],
  data_quality_score INTEGER DEFAULT 0,
  has_verified_email BOOLEAN DEFAULT FALSE,
  has_contact_info BOOLEAN DEFAULT FALSE,

  -- For P2: Creator manager status
  is_active_in_p2 BOOLEAN DEFAULT FALSE,
  p2_onboarded_at TIMESTAMPTZ,
  p2_onboarding_channel TEXT,

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_scraped_at TIMESTAMPTZ
);

-- Indexes for fast search
CREATE INDEX idx_creators_country ON creators(country);
CREATE INDEX idx_creators_primary_niche ON creators(primary_niche);
CREATE INDEX idx_creators_max_followers ON creators(max_followers);
CREATE INDEX idx_creators_primary_platform ON creators(primary_platform);
CREATE INDEX idx_creators_has_contact ON creators(has_contact_info);
CREATE INDEX idx_creators_total_followers ON creators(total_followers);

-- Full text search on name, bio, niches
ALTER TABLE creators ADD COLUMN fts tsvector
  GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(display_name, '') || ' ' || coalesce(bio, '') || ' ' || coalesce(primary_niche, '') || ' ' || coalesce(array_to_string(secondary_niches, ' '), ''))
  ) STORED;
CREATE INDEX idx_creators_fts ON creators USING gin(fts);

-- ============================================
-- PRODUCT 1: Brand user accounts & credits
-- ============================================
CREATE TABLE p1_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  company_name TEXT,

  supabase_auth_id UUID UNIQUE,

  credits_balance INTEGER DEFAULT 5,
  total_credits_purchased INTEGER DEFAULT 0,

  stripe_customer_id TEXT,
  subscription_status TEXT DEFAULT 'free',
  subscription_expires_at TIMESTAMPTZ,

  api_key TEXT UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  api_key_created_at TIMESTAMPTZ DEFAULT NOW(),

  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE p1_credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES p1_users(id),
  amount INTEGER NOT NULL,
  type TEXT NOT NULL,
  description TEXT,
  stripe_payment_id TEXT,
  creator_id UUID REFERENCES creators(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE p1_unlocked_creators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES p1_users(id),
  creator_id UUID REFERENCES creators(id),
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, creator_id)
);

CREATE TABLE p1_saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES p1_users(id),
  name TEXT,
  query_text TEXT,
  filters JSONB,
  alert_enabled BOOLEAN DEFAULT FALSE,
  last_alert_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PRODUCT 2: Brand deals & pipeline
-- ============================================
CREATE TABLE p2_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  brand_name TEXT NOT NULL,
  brand_website TEXT,
  brand_contact_email TEXT,
  brand_contact_name TEXT,
  brand_industry TEXT,
  brand_country TEXT,

  title TEXT,
  description TEXT,
  budget_range TEXT,
  budget_min INTEGER,
  budget_max INTEGER,
  desired_platforms TEXT[],
  desired_niches TEXT[],
  desired_countries TEXT[],
  desired_follower_min INTEGER,
  desired_follower_max INTEGER,

  source TEXT,
  source_url TEXT,

  status TEXT DEFAULT 'active',

  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

CREATE TABLE p2_deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  opportunity_id UUID REFERENCES p2_opportunities(id),
  creator_id UUID REFERENCES creators(id),

  status TEXT DEFAULT 'identified',

  pitch_message TEXT,
  pitch_sent_at TIMESTAMPTZ,
  pitch_channel TEXT,

  followup_count INTEGER DEFAULT 0,
  last_followup_at TIMESTAMPTZ,

  deal_amount NUMERIC(10,2),
  our_commission NUMERIC(10,2),
  commission_paid BOOLEAN DEFAULT FALSE,

  brand_response TEXT,
  brand_responded_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE p2_creator_outreach (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES creators(id),

  channel TEXT NOT NULL,
  message TEXT NOT NULL,

  status TEXT DEFAULT 'sent',

  opportunity_id UUID REFERENCES p2_opportunities(id),

  sent_at TIMESTAMPTZ DEFAULT NOW(),
  responded_at TIMESTAMPTZ
);

-- ============================================
-- SHARED: Data pipeline tracking
-- ============================================
CREATE TABLE scrape_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  query_params JSONB,
  status TEXT DEFAULT 'pending',
  results_count INTEGER DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Row Level Security Policies
-- ============================================
ALTER TABLE creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE p1_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE p1_credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE p1_unlocked_creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE p1_saved_searches ENABLE ROW LEVEL SECURITY;

-- Creators: readable by all authenticated users, writable by service role only
CREATE POLICY "Creators are viewable by authenticated users" ON creators
  FOR SELECT TO authenticated USING (true);

-- P1 Users: users can only see their own data
CREATE POLICY "Users can view own profile" ON p1_users
  FOR SELECT TO authenticated USING (supabase_auth_id = auth.uid());

CREATE POLICY "Users can update own profile" ON p1_users
  FOR UPDATE TO authenticated USING (supabase_auth_id = auth.uid());

-- Credit transactions: users can only see their own
CREATE POLICY "Users can view own transactions" ON p1_credit_transactions
  FOR SELECT TO authenticated
  USING (user_id IN (SELECT id FROM p1_users WHERE supabase_auth_id = auth.uid()));

-- Unlocked creators: users can only see their own
CREATE POLICY "Users can view own unlocked creators" ON p1_unlocked_creators
  FOR SELECT TO authenticated
  USING (user_id IN (SELECT id FROM p1_users WHERE supabase_auth_id = auth.uid()));

-- Saved searches: users can manage their own
CREATE POLICY "Users can manage own saved searches" ON p1_saved_searches
  FOR ALL TO authenticated
  USING (user_id IN (SELECT id FROM p1_users WHERE supabase_auth_id = auth.uid()));

-- Function to auto-create p1_user on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO p1_users (email, supabase_auth_id)
  VALUES (NEW.email, NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER creators_updated_at
  BEFORE UPDATE ON creators
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to calculate data quality score
CREATE OR REPLACE FUNCTION calculate_data_quality_score(creator_row creators)
RETURNS INTEGER AS $$
DECLARE
  score INTEGER := 0;
BEGIN
  IF creator_row.display_name IS NOT NULL THEN score := score + 10; END IF;
  IF creator_row.profile_pic_url IS NOT NULL THEN score := score + 5; END IF;
  IF creator_row.bio IS NOT NULL THEN score := score + 10; END IF;
  IF creator_row.platforms IS NOT NULL AND jsonb_array_length(creator_row.platforms) > 0 THEN score := score + 15; END IF;
  IF creator_row.platforms IS NOT NULL AND jsonb_array_length(creator_row.platforms) > 1 THEN score := score + 10; END IF;
  IF creator_row.email IS NOT NULL THEN score := score + 20; END IF;
  IF creator_row.whatsapp IS NOT NULL OR creator_row.phone IS NOT NULL THEN score := score + 10; END IF;
  IF creator_row.avg_engagement_rate IS NOT NULL THEN score := score + 10; END IF;
  IF creator_row.last_scraped_at IS NOT NULL AND creator_row.last_scraped_at > NOW() - INTERVAL '30 days' THEN score := score + 10; END IF;
  RETURN score;
END;
$$ LANGUAGE plpgsql IMMUTABLE;
