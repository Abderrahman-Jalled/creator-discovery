import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CreatorFind - Discover MENA & Africa Content Creators',
  description: 'The first AI-powered discovery platform for content creators in the Middle East, North Africa, and Sub-Saharan Africa. Search in natural language, get instant results with verified contact info.',
  keywords: ['influencer discovery', 'MENA creators', 'Africa creators', 'influencer marketing', 'creator database'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
