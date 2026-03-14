'use client'

import { useState, useCallback } from 'react'
import { SearchBar } from '@/components/search/search-bar'
import { FilterSidebar } from '@/components/search/filter-sidebar'
import { CreatorCard } from '@/components/creator-card/creator-card'
import { SearchFilters, CreatorSearchResult } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { SlidersHorizontal, Download, Bookmark } from 'lucide-react'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<SearchFilters>({})
  const [creators, setCreators] = useState<CreatorSearchResult[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [unlockingId, setUnlockingId] = useState<string | null>(null)

  const doSearch = useCallback(async (searchQuery: string, searchFilters: SearchFilters, searchPage: number) => {
    setLoading(true)
    try {
      const res = await fetch('/api/creators/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery || undefined,
          filters: Object.keys(searchFilters).length > 0 ? searchFilters : undefined,
          page: searchPage,
          pageSize: 20,
        }),
      })
      const data = await res.json()
      if (data.creators) {
        setCreators(data.creators)
        setTotal(data.total)
        if (data.filters && searchQuery) {
          setFilters(data.filters)
        }
      }
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSearch = (q: string) => {
    setQuery(q)
    setPage(1)
    doSearch(q, {}, 1)
  }

  const handleFilterChange = (newFilters: SearchFilters) => {
    setFilters(newFilters)
    setPage(1)
    doSearch('', newFilters, 1)
  }

  const handleUnlock = async (creatorId: string) => {
    setUnlockingId(creatorId)
    try {
      const res = await fetch(`/api/creators/${creatorId}/unlock`, { method: 'POST' })
      const data = await res.json()
      if (data.is_unlocked) {
        setCreators(prev =>
          prev.map(c => c.id === creatorId ? { ...c, ...data, is_unlocked: true } : c)
        )
      } else if (data.error) {
        alert(data.error)
      }
    } catch {
      alert('Failed to unlock creator')
    } finally {
      setUnlockingId(null)
    }
  }

  const handleExport = async () => {
    const unlockedIds = creators.filter(c => c.is_unlocked).map(c => c.id)
    if (unlockedIds.length === 0) {
      alert('No unlocked creators to export. Unlock creators first to export their contact info.')
      return
    }
    try {
      const res = await fetch('/api/creators/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creator_ids: unlockedIds }),
      })
      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `creators-export.csv`
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch {
      alert('Export failed')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Bar */}
      <div className="max-w-3xl mx-auto mb-8">
        <SearchBar onSearch={handleSearch} loading={loading} initialQuery={query} />
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="w-4 h-4 mr-1.5" />
            Filters
          </Button>
          {total > 0 && (
            <span className="text-sm text-gray-500">
              {total.toLocaleString()} creator{total !== 1 ? 's' : ''} found
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1.5" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Filter Sidebar */}
        {showFilters && (
          <div className="w-64 shrink-0">
            <div className="sticky top-24 bg-white rounded-xl border border-gray-200 p-4">
              <FilterSidebar
                filters={filters}
                onChange={handleFilterChange}
                onClear={() => {
                  setFilters({})
                  doSearch(query, {}, 1)
                }}
              />
            </div>
          </div>
        )}

        {/* Results Grid */}
        <div className="flex-1">
          {creators.length === 0 && !loading && (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900">Search for creators</h3>
              <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
                Type a natural language query like &quot;beauty creators in Tunisia with 50K+ followers&quot; or use the filters.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {creators.map((creator) => (
              <CreatorCard
                key={creator.id}
                creator={creator}
                onUnlock={handleUnlock}
                unlocking={unlockingId === creator.id}
              />
            ))}
          </div>

          {/* Pagination */}
          {total > 20 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => {
                  const newPage = page - 1
                  setPage(newPage)
                  doSearch(query, filters, newPage)
                }}
              >
                Previous
              </Button>
              <span className="text-sm text-gray-600">
                Page {page} of {Math.ceil(total / 20)}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= Math.ceil(total / 20)}
                onClick={() => {
                  const newPage = page + 1
                  setPage(newPage)
                  doSearch(query, filters, newPage)
                }}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
