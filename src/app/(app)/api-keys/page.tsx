'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, Key, Code } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function ApiKeysPage() {
  const [apiKey, setApiKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchKey = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const res = await fetch('/api/credits/balance')
        const data = await res.json()
        // API key is available in the user profile
        setApiKey(data.api_key || 'Configure in dashboard')
      }
      setLoading(false)
    }
    fetchKey()
  }, [])

  const copyToClipboard = () => {
    if (apiKey) {
      navigator.clipboard.writeText(apiKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">API Keys</h1>

      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-indigo-600" />
            <h2 className="font-semibold text-gray-900">Your API Key</h2>
          </div>
          <p className="text-sm text-gray-500 mt-1">Use this key to authenticate with the MCP server or GPT Action.</p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-4 py-2.5 bg-gray-50 rounded-lg text-sm font-mono text-gray-700 border border-gray-200">
              {apiKey || '••••••••••••••••••••••••'}
            </code>
            <Button variant="outline" size="sm" onClick={copyToClipboard}>
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* MCP Setup Instructions */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Code className="w-5 h-5 text-indigo-600" />
            <h2 className="font-semibold text-gray-900">Claude MCP Server Setup</h2>
          </div>
          <p className="text-sm text-gray-500 mt-1">Search for creators directly inside Claude Desktop.</p>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-3">Add this to your Claude Desktop MCP configuration:</p>
          <pre className="bg-gray-900 text-gray-100 rounded-lg p-4 text-sm overflow-x-auto">
{`{
  "mcpServers": {
    "creator-discovery": {
      "command": "npx",
      "args": ["-y", "@creatorfind/mcp-server"],
      "env": {
        "CREATORFIND_API_KEY": "${apiKey || 'YOUR_API_KEY'}"
      }
    }
  }
}`}
          </pre>
        </CardContent>
      </Card>

      {/* GPT Action Setup */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-gray-900">ChatGPT GPT Action</h2>
          <p className="text-sm text-gray-500 mt-1">Use CreatorFind as a GPT Action in ChatGPT.</p>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-3">
            Import the OpenAPI spec from <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">/api/openapi.json</code> in your GPT Action configuration.
            Use Bearer token authentication with your API key.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
