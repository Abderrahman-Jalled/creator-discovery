#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { CreatorFindClient } from './api-client.js'

const apiKey = process.env.CREATORFIND_API_KEY
const baseUrl = process.env.CREATORFIND_API_URL

if (!apiKey) {
  console.error('Error: CREATORFIND_API_KEY environment variable is required')
  process.exit(1)
}

const client = new CreatorFindClient(apiKey, baseUrl)

const server = new McpServer({
  name: 'creatorfind',
  version: '1.0.0',
})

// Tool: search_creators
server.tool(
  'search_creators',
  'Search for content creators in MENA/Africa by niche, country, platform, and follower count. Use natural language queries like "beauty creators in Morocco with 50K+ followers on Instagram".',
  {
    query: z.string().describe('Natural language search query describing the type of creators you want to find'),
    page: z.number().optional().describe('Page number for pagination (default: 1)'),
  },
  async ({ query, page }) => {
    try {
      const results = await client.searchCreators(query, page || 1)

      if (!results.creators || results.creators.length === 0) {
        return {
          content: [{
            type: 'text' as const,
            text: `No creators found matching "${query}". Try broadening your search (e.g., different country, wider follower range, or different niche).`,
          }],
        }
      }

      const summary = results.creators.map((c: any, i: number) => {
        const platforms = c.platforms?.map((p: any) => `${p.platform}: ${formatFollowers(p.followers)}`).join(', ') || 'N/A'
        return `${i + 1}. **${c.display_name}** (@${c.username || 'N/A'})
   - Location: ${[c.city, c.country_name].filter(Boolean).join(', ') || 'N/A'}
   - Niche: ${c.primary_niche || 'N/A'}
   - Platforms: ${platforms}
   - Engagement: ${c.avg_engagement_rate ? `${c.avg_engagement_rate}%` : 'N/A'}
   - Contact: ${c.is_unlocked ? 'Unlocked' : c.has_contact_info ? 'Available (1 credit to unlock)' : 'Not available'}
   - ID: ${c.id}`
      }).join('\n\n')

      return {
        content: [{
          type: 'text' as const,
          text: `Found ${results.total} creators matching "${query}" (showing page ${results.page} of ${results.totalPages}):\n\n${summary}\n\nUse get_creator_profile for details or unlock_creator_contact to reveal contact info.`,
        }],
      }
    } catch (error: any) {
      return {
        content: [{ type: 'text' as const, text: `Search failed: ${error.message}` }],
        isError: true,
      }
    }
  }
)

// Tool: get_creator_profile
server.tool(
  'get_creator_profile',
  'Get detailed profile information for a specific creator including all platform stats, bio, and location.',
  {
    creator_id: z.string().describe('The UUID of the creator to look up'),
  },
  async ({ creator_id }) => {
    try {
      const creator = await client.getCreatorProfile(creator_id)

      const platforms = creator.platforms?.map((p: any) =>
        `- ${p.platform}: @${p.username} | ${formatFollowers(p.followers)} followers | ${p.engagement_rate ? `${p.engagement_rate}% engagement` : 'N/A'} | ${p.avg_views ? `${formatFollowers(p.avg_views)} avg views` : ''}`
      ).join('\n') || 'No platform data'

      let contactSection = ''
      if (creator.is_unlocked) {
        const contacts = []
        if (creator.email) contacts.push(`Email: ${creator.email}`)
        if (creator.whatsapp) contacts.push(`WhatsApp: ${creator.whatsapp}`)
        if (creator.phone) contacts.push(`Phone: ${creator.phone}`)
        if (creator.website_url) contacts.push(`Website: ${creator.website_url}`)
        contactSection = contacts.length > 0 ? `\n\n**Contact Info (Unlocked):**\n${contacts.join('\n')}` : '\n\nNo contact info on file.'
      } else {
        contactSection = creator.has_contact_info
          ? '\n\n**Contact Info:** Locked. Use unlock_creator_contact to reveal (costs 1 credit).'
          : '\n\n**Contact Info:** Not available for this creator.'
      }

      return {
        content: [{
          type: 'text' as const,
          text: `**${creator.display_name}** (@${creator.username || 'N/A'})

**Location:** ${[creator.city, creator.country_name].filter(Boolean).join(', ') || 'N/A'}
**Languages:** ${creator.languages?.join(', ') || 'N/A'}
**Niche:** ${creator.primary_niche || 'N/A'}${creator.secondary_niches?.length ? ` (also: ${creator.secondary_niches.join(', ')})` : ''}
**Total Followers:** ${formatFollowers(creator.total_followers)}
**Avg Engagement:** ${creator.avg_engagement_rate ? `${creator.avg_engagement_rate}%` : 'N/A'}

**Bio:**
${creator.bio || 'No bio available'}

**Platforms:**
${platforms}${contactSection}`,
        }],
      }
    } catch (error: any) {
      return {
        content: [{ type: 'text' as const, text: `Failed to get creator: ${error.message}` }],
        isError: true,
      }
    }
  }
)

// Tool: unlock_creator_contact
server.tool(
  'unlock_creator_contact',
  'Spend 1 credit to reveal a creator\'s contact information (email, WhatsApp, phone). Only works if the creator has contact info available.',
  {
    creator_id: z.string().describe('The UUID of the creator whose contact info to unlock'),
  },
  async ({ creator_id }) => {
    try {
      const result = await client.unlockCreatorContact(creator_id)

      if (result.is_unlocked) {
        const contacts = []
        if (result.email) contacts.push(`Email: ${result.email}`)
        if (result.whatsapp) contacts.push(`WhatsApp: ${result.whatsapp}`)
        if (result.phone) contacts.push(`Phone: ${result.phone}`)
        if (result.website_url) contacts.push(`Website: ${result.website_url}`)

        return {
          content: [{
            type: 'text' as const,
            text: `Contact info unlocked for **${result.display_name}**:\n\n${contacts.join('\n') || 'No contact info on file (credit refunded).'}`,
          }],
        }
      }

      return {
        content: [{ type: 'text' as const, text: `Failed to unlock: ${result.error || 'Unknown error'}` }],
        isError: true,
      }
    } catch (error: any) {
      return {
        content: [{ type: 'text' as const, text: `Unlock failed: ${error.message}` }],
        isError: true,
      }
    }
  }
)

// Tool: get_credit_balance
server.tool(
  'get_credit_balance',
  'Check how many search credits the user has remaining and their current plan.',
  {},
  async () => {
    try {
      const balance = await client.getCreditBalance()
      return {
        content: [{
          type: 'text' as const,
          text: `**Credit Balance:** ${balance.balance} credits\n**Plan:** ${balance.plan}\n**Can unlock:** ${balance.canUnlock ? 'Yes' : 'No — purchase more credits'}`,
        }],
      }
    } catch (error: any) {
      return {
        content: [{ type: 'text' as const, text: `Failed to get balance: ${error.message}` }],
        isError: true,
      }
    }
  }
)

function formatFollowers(count: number): string {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
  return count.toString()
}

// Start the server
async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch(console.error)
