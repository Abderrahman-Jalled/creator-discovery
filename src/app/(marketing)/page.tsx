import Link from 'next/link'
import { Search, Zap, Globe, CreditCard, Code, MessageSquare } from 'lucide-react'

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
              Find MENA & Africa Creators in Seconds
            </h1>
            <p className="mt-6 text-lg md:text-xl text-indigo-100 max-w-2xl">
              The first AI-powered discovery platform for content creators in the Middle East, North Africa, and Sub-Saharan Africa. Search in natural language, get instant results with verified contact info.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center px-6 py-3 bg-white text-indigo-700 font-semibold rounded-xl hover:bg-indigo-50 transition-colors shadow-lg"
              >
                Start Free — 5 Lookups Included
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center px-6 py-3 border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
              >
                Try a Search
              </Link>
            </div>
          </div>

          {/* Demo Search */}
          <div className="mt-16 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6 max-w-2xl">
            <div className="flex items-center gap-3 bg-white/90 rounded-xl px-4 py-3.5 text-gray-900">
              <Search className="w-5 h-5 text-gray-400" />
              <span className="text-gray-600">beauty creators in Tunisia with 50K+ followers on Instagram</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { name: 'Nour Beauty', location: 'Tunis, Tunisia', followers: '120K', platform: 'TikTok' },
                { name: 'Fatima Glow', location: 'Sfax, Tunisia', followers: '85K', platform: 'Instagram' },
                { name: 'Yasmine Skin', location: 'Sousse, Tunisia', followers: '67K', platform: 'Instagram' },
              ].map((creator) => (
                <div key={creator.name} className="bg-white/20 rounded-lg p-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 mb-2" />
                  <p className="text-sm font-medium">{creator.name}</p>
                  <p className="text-xs text-indigo-200">{creator.location}</p>
                  <p className="text-xs text-indigo-200">{creator.followers} on {creator.platform}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Built for brands targeting MENA & Africa</h2>
            <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
              Stop spending hours searching Instagram manually. Find the perfect creators for your campaign in seconds.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Search,
                title: 'Natural Language Search',
                description: 'Just type what you need: "tech youtubers in Egypt with 100K+ subs". Our AI understands and finds matching creators instantly.',
              },
              {
                icon: Globe,
                title: '19 MENA & Africa Countries',
                description: 'Tunisia, Morocco, Egypt, Nigeria, UAE, Saudi Arabia, Algeria, Kenya, South Africa, Ghana, and more. Coverage across the entire region.',
              },
              {
                icon: Zap,
                title: 'Verified Contact Info',
                description: 'Email, WhatsApp, phone — verified and up-to-date. No more guessing or DMing into the void. Pay only for contacts you unlock.',
              },
              {
                icon: CreditCard,
                title: 'Pay Per Result',
                description: 'Search for free. Only pay when you find someone you want to contact. Credits start at $0.50 per creator.',
              },
              {
                icon: Code,
                title: 'Works Inside Claude & ChatGPT',
                description: 'Use our MCP server or GPT Action to search for creators right inside your AI assistant. No context switching.',
              },
              {
                icon: MessageSquare,
                title: 'CSV Export',
                description: 'Export your unlocked creators to CSV for easy import into your CRM, outreach tool, or spreadsheet.',
              },
            ].map((feature) => (
              <div key={feature.title} className="p-6 rounded-xl border border-gray-100 hover:border-indigo-100 hover:shadow-md transition-all">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple, transparent pricing</h2>
          <p className="text-lg text-gray-500 mb-12">Search for free. Pay only when you unlock contact info.</p>

          <div className="grid md:grid-cols-4 gap-4">
            {[
              { name: 'Free', price: '$0', desc: '5 creator lookups', highlight: false },
              { name: '50 Credits', price: '$25', desc: '$0.50 per creator', highlight: false },
              { name: '200 Credits', price: '$80', desc: '$0.40 per creator', highlight: true },
              { name: 'Unlimited', price: '$149/mo', desc: 'Unlimited lookups', highlight: false },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`p-6 rounded-xl ${plan.highlight ? 'bg-indigo-600 text-white shadow-xl scale-105' : 'bg-white border border-gray-200'}`}
              >
                <p className={`text-sm font-medium ${plan.highlight ? 'text-indigo-200' : 'text-gray-500'}`}>{plan.name}</p>
                <p className="text-3xl font-bold mt-2">{plan.price}</p>
                <p className={`text-sm mt-1 ${plan.highlight ? 'text-indigo-200' : 'text-gray-500'}`}>{plan.desc}</p>
              </div>
            ))}
          </div>

          <Link
            href="/signup"
            className="inline-flex items-center px-8 py-3 mt-12 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Get Started Free
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900">Ready to find your next creator partner?</h2>
          <p className="mt-4 text-lg text-gray-500">
            Join brands already using CreatorFind to discover and connect with MENA & Africa&apos;s top content creators.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Start Free
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Search className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-gray-900">CreatorFind</span>
            </div>
            <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} CreatorFind. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
