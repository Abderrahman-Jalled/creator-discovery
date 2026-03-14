'use client'

import { useState, FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Search } from 'lucide-react'

interface SearchBarProps {
  onSearch: (query: string) => void
  loading?: boolean
  initialQuery?: string
  placeholder?: string
}

export function SearchBar({ onSearch, loading, initialQuery = '', placeholder }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      onSearch(query.trim())
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative flex items-center">
        <Search className="absolute left-4 w-5 h-5 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder || 'Find beauty creators in Morocco with 50K+ followers on Instagram...'}
          className="w-full pl-12 pr-28 py-4 text-base rounded-xl border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm"
        />
        <div className="absolute right-2">
          <Button type="submit" loading={loading} size="md">
            Search
          </Button>
        </div>
      </div>
      <p className="mt-2 text-sm text-gray-500">
        Try: &quot;tech youtubers in Egypt&quot;, &quot;fitness creators in Nigeria with 100K+ followers&quot;, &quot;food bloggers in the Gulf&quot;
      </p>
    </form>
  )
}
