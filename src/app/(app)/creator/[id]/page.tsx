'use client'

import { useEffect, useState } from 'react'
import { use } from 'react'
import { Creator } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowLeft, Lock, Mail, Phone, MessageCircle, ExternalLink, MapPin, Users, TrendingUp, Calendar } from 'lucide-react'
import Link from 'next/link'

function formatFollowers(count: number): string {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
  return count.toString()
}

export default function CreatorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [creator, setCreator] = useState<Creator & { is_unlocked?: boolean } | null>(null)
  const [loading, setLoading] = useState(true)
  const [unlocking, setUnlocking] = useState(false)

  useEffect(() => {
    fetch(`/api/creators/${id}`)
      .then(r => r.json())
      .then(data => {
        if (!data.error) setCreator(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  const handleUnlock = async () => {
    setUnlocking(true)
    try {
      const res = await fetch(`/api/creators/${id}/unlock`, { method: 'POST' })
      const data = await res.json()
      if (data.is_unlocked) {
        setCreator(data)
      } else {
        alert(data.error || 'Failed to unlock')
      }
    } catch {
      alert('Failed to unlock creator')
    } finally {
      setUnlocking(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto" />
      </div>
    )
  }

  if (!creator) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-semibold text-gray-900">Creator not found</h2>
        <Link href="/search" className="text-indigo-600 hover:underline mt-2 inline-block">Back to search</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/search" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to search
      </Link>

      {/* Header */}
      <div className="flex items-start gap-6 mb-8">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-3xl font-bold shrink-0">
          {creator.display_name.charAt(0)}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{creator.display_name}</h1>
          {creator.username && <p className="text-gray-500">@{creator.username}</p>}
          <div className="flex items-center gap-4 mt-2">
            {creator.country_name && (
              <span className="flex items-center gap-1 text-sm text-gray-600">
                <MapPin className="w-4 h-4" /> {[creator.city, creator.country_name].filter(Boolean).join(', ')}
              </span>
            )}
            <span className="flex items-center gap-1 text-sm text-gray-600">
              <Users className="w-4 h-4" /> {formatFollowers(creator.total_followers)} total followers
            </span>
            {creator.avg_engagement_rate && (
              <span className="flex items-center gap-1 text-sm text-gray-600">
                <TrendingUp className="w-4 h-4" /> {creator.avg_engagement_rate}% avg engagement
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {creator.primary_niche && <Badge variant="info">{creator.primary_niche}</Badge>}
            {creator.secondary_niches?.map(n => <Badge key={n}>{n}</Badge>)}
            {creator.languages?.map(l => <Badge key={l} variant="default">{l.toUpperCase()}</Badge>)}
          </div>
        </div>
      </div>

      {/* Bio */}
      {creator.bio && (
        <Card className="mb-6">
          <CardContent>
            <h3 className="font-medium text-gray-900 mb-2">About</h3>
            <p className="text-gray-600 whitespace-pre-wrap">{creator.bio}</p>
          </CardContent>
        </Card>
      )}

      {/* Platforms */}
      <Card className="mb-6">
        <CardContent>
          <h3 className="font-medium text-gray-900 mb-4">Platforms</h3>
          <div className="grid gap-3">
            {creator.platforms?.map((p) => (
              <div key={p.platform} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="capitalize font-medium text-gray-900">{p.platform}</span>
                  <span className="text-sm text-gray-500">@{p.username}</span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-700"><strong>{formatFollowers(p.followers)}</strong> followers</span>
                  {p.engagement_rate && <span className="text-gray-700"><strong>{p.engagement_rate}%</strong> engagement</span>}
                  {p.avg_views && <span className="text-gray-700"><strong>{formatFollowers(p.avg_views)}</strong> avg views</span>}
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noopener" className="text-indigo-600 hover:text-indigo-800">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Contact Info */}
      <Card>
        <CardContent>
          <h3 className="font-medium text-gray-900 mb-4">Contact Information</h3>
          {creator.is_unlocked ? (
            <div className="space-y-3">
              {creator.email && (
                <a href={`mailto:${creator.email}`} className="flex items-center gap-3 text-gray-700 hover:text-indigo-600">
                  <Mail className="w-5 h-5" /> {creator.email}
                </a>
              )}
              {creator.whatsapp && (
                <a href={`https://wa.me/${creator.whatsapp}`} target="_blank" rel="noopener" className="flex items-center gap-3 text-gray-700 hover:text-green-600">
                  <MessageCircle className="w-5 h-5" /> {creator.whatsapp}
                </a>
              )}
              {creator.phone && (
                <a href={`tel:${creator.phone}`} className="flex items-center gap-3 text-gray-700 hover:text-indigo-600">
                  <Phone className="w-5 h-5" /> {creator.phone}
                </a>
              )}
              {creator.website_url && (
                <a href={creator.website_url} target="_blank" rel="noopener" className="flex items-center gap-3 text-gray-700 hover:text-indigo-600">
                  <ExternalLink className="w-5 h-5" /> {creator.website_url}
                </a>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Lock className="w-8 h-8 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-4">Contact information is locked. Use 1 credit to reveal.</p>
              <Button onClick={handleUnlock} loading={unlocking} disabled={!creator.has_contact_info}>
                {creator.has_contact_info ? 'Unlock Contact Info (1 credit)' : 'No Contact Info Available'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data freshness */}
      {creator.last_scraped_at && (
        <p className="mt-4 text-xs text-gray-400 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          Last updated: {new Date(creator.last_scraped_at).toLocaleDateString()}
        </p>
      )}
    </div>
  )
}
