'use client'

import { CreatorSearchResult } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Lock, Unlock, MapPin, Users, TrendingUp, Mail, Phone, MessageCircle, ExternalLink } from 'lucide-react'
import Link from 'next/link'

interface CreatorCardProps {
  creator: CreatorSearchResult
  onUnlock?: (creatorId: string) => void
  unlocking?: boolean
}

function formatFollowers(count: number): string {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
  return count.toString()
}

const platformColors: Record<string, string> = {
  instagram: 'bg-pink-100 text-pink-800',
  tiktok: 'bg-gray-900 text-white',
  youtube: 'bg-red-100 text-red-800',
  twitter: 'bg-blue-100 text-blue-800',
  linkedin: 'bg-blue-200 text-blue-900',
  facebook: 'bg-blue-100 text-blue-800',
  snapchat: 'bg-yellow-100 text-yellow-800',
}

export function CreatorCard({ creator, onUnlock, unlocking }: CreatorCardProps) {
  return (
    <Card hover className="overflow-hidden">
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xl font-bold shrink-0">
            {creator.display_name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <Link href={`/creator/${creator.id}`} className="hover:text-indigo-600 transition-colors">
              <h3 className="font-semibold text-gray-900 truncate">{creator.display_name}</h3>
            </Link>
            {creator.username && (
              <p className="text-sm text-gray-500">@{creator.username}</p>
            )}
            {(creator.country_name || creator.city) && (
              <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3" />
                {[creator.city, creator.country_name].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Bio */}
        {creator.bio && (
          <p className="mt-3 text-sm text-gray-600 line-clamp-2">{creator.bio}</p>
        )}

        {/* Niches */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {creator.primary_niche && (
            <Badge variant="info">{creator.primary_niche}</Badge>
          )}
          {creator.secondary_niches?.map((niche) => (
            <Badge key={niche}>{niche}</Badge>
          ))}
        </div>

        {/* Stats */}
        <div className="mt-4 flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1 text-gray-700">
            <Users className="w-4 h-4" />
            <span className="font-medium">{formatFollowers(creator.max_followers)}</span>
          </div>
          {creator.avg_engagement_rate && (
            <div className="flex items-center gap-1 text-gray-700">
              <TrendingUp className="w-4 h-4" />
              <span className="font-medium">{creator.avg_engagement_rate}%</span>
            </div>
          )}
        </div>

        {/* Platforms */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {creator.platforms?.map((p) => (
            <span
              key={p.platform}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${platformColors[p.platform] || 'bg-gray-100 text-gray-800'}`}
            >
              {p.platform}
              <span className="opacity-75">{formatFollowers(p.followers)}</span>
            </span>
          ))}
        </div>

        {/* Contact Info / Unlock */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          {creator.is_unlocked ? (
            <div className="space-y-1.5">
              {(creator as any).email && (
                <a href={`mailto:${(creator as any).email}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600">
                  <Mail className="w-4 h-4" /> {(creator as any).email}
                </a>
              )}
              {(creator as any).whatsapp && (
                <a href={`https://wa.me/${(creator as any).whatsapp}`} target="_blank" rel="noopener" className="flex items-center gap-2 text-sm text-gray-600 hover:text-green-600">
                  <MessageCircle className="w-4 h-4" /> {(creator as any).whatsapp}
                </a>
              )}
              {(creator as any).website_url && (
                <a href={(creator as any).website_url} target="_blank" rel="noopener" className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600">
                  <ExternalLink className="w-4 h-4" /> Website
                </a>
              )}
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => onUnlock?.(creator.id)}
              loading={unlocking}
            >
              {creator.has_contact_info ? (
                <>
                  <Lock className="w-4 h-4 mr-1.5" />
                  Unlock Contact Info (1 credit)
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-1.5 opacity-50" />
                  No Contact Info Available
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
