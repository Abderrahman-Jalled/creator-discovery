'use client'

import { SearchFilters } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

interface FilterSidebarProps {
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
  onClear: () => void
}

const COUNTRIES = [
  { code: 'TN', name: 'Tunisia' }, { code: 'MA', name: 'Morocco' }, { code: 'EG', name: 'Egypt' },
  { code: 'NG', name: 'Nigeria' }, { code: 'AE', name: 'UAE' }, { code: 'SA', name: 'Saudi Arabia' },
  { code: 'DZ', name: 'Algeria' }, { code: 'KE', name: 'Kenya' }, { code: 'ZA', name: 'South Africa' },
  { code: 'GH', name: 'Ghana' }, { code: 'SN', name: 'Senegal' }, { code: 'IQ', name: 'Iraq' },
  { code: 'JO', name: 'Jordan' }, { code: 'LB', name: 'Lebanon' }, { code: 'QA', name: 'Qatar' },
  { code: 'BH', name: 'Bahrain' }, { code: 'OM', name: 'Oman' }, { code: 'KW', name: 'Kuwait' },
]

const NICHES = ['beauty', 'tech', 'food', 'fitness', 'fashion', 'comedy', 'education', 'lifestyle', 'travel', 'gaming', 'music', 'business', 'health']

const PLATFORMS = ['instagram', 'tiktok', 'youtube', 'twitter', 'linkedin', 'facebook', 'snapchat']

const FOLLOWER_RANGES = [
  { label: '10K+', min: 10000 },
  { label: '50K+', min: 50000 },
  { label: '100K+', min: 100000 },
  { label: '500K+', min: 500000 },
  { label: '1M+', min: 1000000 },
]

export function FilterSidebar({ filters, onChange, onClear }: FilterSidebarProps) {
  const toggleArrayFilter = (key: 'niches' | 'countries' | 'platforms', value: string) => {
    const current = filters[key] || []
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    onChange({ ...filters, [key]: updated.length > 0 ? updated : undefined })
  }

  const hasFilters = Object.values(filters).some((v) => v !== undefined && (Array.isArray(v) ? v.length > 0 : true))

  return (
    <div className="w-full space-y-6">
      {hasFilters && (
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Active Filters</span>
          <Button variant="ghost" size="sm" onClick={onClear}>
            <X className="w-4 h-4 mr-1" /> Clear All
          </Button>
        </div>
      )}

      {/* Countries */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">Country</h4>
        <div className="flex flex-wrap gap-1.5">
          {COUNTRIES.map((c) => (
            <button
              key={c.code}
              onClick={() => toggleArrayFilter('countries', c.code)}
              className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${
                filters.countries?.includes(c.code)
                  ? 'bg-indigo-100 border-indigo-300 text-indigo-800'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Niches */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">Niche</h4>
        <div className="flex flex-wrap gap-1.5">
          {NICHES.map((niche) => (
            <button
              key={niche}
              onClick={() => toggleArrayFilter('niches', niche)}
              className={`px-2.5 py-1 text-xs rounded-full border transition-colors capitalize ${
                filters.niches?.includes(niche)
                  ? 'bg-indigo-100 border-indigo-300 text-indigo-800'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {niche}
            </button>
          ))}
        </div>
      </div>

      {/* Platforms */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">Platform</h4>
        <div className="flex flex-wrap gap-1.5">
          {PLATFORMS.map((platform) => (
            <button
              key={platform}
              onClick={() => toggleArrayFilter('platforms', platform)}
              className={`px-2.5 py-1 text-xs rounded-full border transition-colors capitalize ${
                filters.platforms?.includes(platform)
                  ? 'bg-indigo-100 border-indigo-300 text-indigo-800'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {platform}
            </button>
          ))}
        </div>
      </div>

      {/* Follower Range */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">Min Followers</h4>
        <div className="flex flex-wrap gap-1.5">
          {FOLLOWER_RANGES.map((range) => (
            <button
              key={range.min}
              onClick={() => onChange({ ...filters, follower_min: filters.follower_min === range.min ? undefined : range.min })}
              className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${
                filters.follower_min === range.min
                  ? 'bg-indigo-100 border-indigo-300 text-indigo-800'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Engagement Rate */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">Min Engagement Rate</h4>
        <input
          type="range"
          min="0"
          max="10"
          step="0.5"
          value={filters.engagement_min || 0}
          onChange={(e) => {
            const val = parseFloat(e.target.value)
            onChange({ ...filters, engagement_min: val > 0 ? val : undefined })
          }}
          className="w-full accent-indigo-600"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>Any</span>
          <span>{filters.engagement_min ? `${filters.engagement_min}%+` : 'Any'}</span>
          <span>10%+</span>
        </div>
      </div>
    </div>
  )
}
