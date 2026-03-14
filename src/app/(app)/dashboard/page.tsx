'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CreatorCard } from '@/components/creator-card/creator-card'
import { CreatorSearchResult, SavedSearch } from '@/lib/types'
import { CreditCard, Users, Bookmark, Download } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const [credits, setCredits] = useState<{ balance: number; plan: string } | null>(null)
  const [unlockedCreators, setUnlockedCreators] = useState<CreatorSearchResult[]>([])
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/credits/balance').then(r => r.json()),
      fetch('/api/saved-searches').then(r => r.json()),
    ]).then(([creditsData, searchesData]) => {
      setCredits(creditsData)
      setSavedSearches(searchesData.searches || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto" />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="flex items-center gap-4 py-5">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Credits Balance</p>
              <p className="text-2xl font-bold text-gray-900">{credits?.balance ?? 0}</p>
              <Badge variant={credits?.plan === 'unlimited' ? 'success' : 'default'}>
                {credits?.plan || 'free'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 py-5">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Unlocked Creators</p>
              <p className="text-2xl font-bold text-gray-900">{unlockedCreators.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 py-5">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Bookmark className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Saved Searches</p>
              <p className="text-2xl font-bold text-gray-900">{savedSearches.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3 mb-8">
        <Link href="/search">
          <Button>Search Creators</Button>
        </Link>
        <Link href="/pricing">
          <Button variant="outline">Buy Credits</Button>
        </Link>
        <Button variant="outline" onClick={async () => {
          const res = await fetch('/api/creators/export', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          })
          if (res.ok) {
            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'creators-export.csv'
            a.click()
          }
        }}>
          <Download className="w-4 h-4 mr-1.5" />
          Export All Unlocked
        </Button>
      </div>

      {/* Saved Searches */}
      {savedSearches.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <h2 className="font-semibold text-gray-900">Saved Searches</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {savedSearches.map(search => (
                <div key={search.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{search.name || search.query_text}</p>
                    <p className="text-sm text-gray-500">{search.query_text}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {search.alert_enabled && <Badge variant="success">Alerts On</Badge>}
                    <Link href={`/search?q=${encodeURIComponent(search.query_text)}`}>
                      <Button variant="outline" size="sm">Run Search</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
