import { NextRequest, NextResponse } from 'next/server'
import { runDailyScrape } from '@/lib/scrapers/youtube'
import { batchEnrichContacts } from '@/lib/scrapers/bio-links'

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.API_SECRET_KEY}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Run YouTube scraping
    const scrapeResults = await runDailyScrape()

    // Run contact enrichment
    const enriched = await batchEnrichContacts(100)

    return NextResponse.json({
      success: true,
      scrape_results: scrapeResults,
      contacts_enriched: enriched,
    })
  } catch (error) {
    console.error('Cron scrape error:', error)
    return NextResponse.json({ error: 'Scrape failed' }, { status: 500 })
  }
}
