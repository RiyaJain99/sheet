"use client"
import '../styles/globals.css'
import React, { Suspense } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'

const AuthUI = dynamic(() => import('./AuthUI'), { ssr: false })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isEditorRoute = pathname?.startsWith('/editor/')

  return (
    <html lang="en">
      <body className="bg-background text-text antialiased">
        <div className="min-h-screen flex flex-col">
          {!isEditorRoute && (
            <header className="bg-surface border-b border-border sticky top-0 z-40">
              <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-bold">S</span>
                    </div>
                    <span className="font-semibold text-text">
                      SheetFlow
                    </span>
                  </Link>
                </div>
                <Suspense fallback={<div className="text-sm text-text-muted">Loading...</div>}>
                  <AuthUI />
                </Suspense>
              </div>
            </header>
          )}
          <main className={isEditorRoute ? 'flex-1' : 'flex-1 max-w-7xl mx-auto w-full px-6 py-8'}>
            {children}
          </main>
          {!isEditorRoute && (
            <footer className="bg-surface border-t border-border mt-auto py-6">
              <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                  <div>
                    <h3 className="text-text font-semibold mb-2">SheetFlow</h3>
                    <p className="text-text-muted text-sm">Real-time collaborative spreadsheet</p>
                  </div>
                  <div>
                    <h3 className="text-text font-semibold mb-2">Features</h3>
                    <ul className="text-text-muted text-sm space-y-1">
                      <li>Real-time collaboration</li>
                      <li>Dynamic grids</li>
                      <li>Formula support</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-text font-semibold mb-2">Tech Stack</h3>
                    <p className="text-text-muted text-sm">Next.js 14 • TypeScript • Firebase • Tailwind</p>
                  </div>
                </div>
                <div className="border-t border-border pt-4 text-center text-text-muted text-sm">
                  <p>&copy; 2026 SheetFlow</p>
                </div>
              </div>
            </footer>
          )}
        </div>
      </body>
    </html>
  )
}
