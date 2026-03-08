"use client"
import React, { useEffect, useState } from 'react'
import { collection, db, addDoc, serverTimestamp } from '../lib/firebase'
import { onSnapshot as fbOnSnapshot } from 'firebase/firestore'
import DocumentCard from '../components/DocumentCard'
import RenameDialog from '../components/RenameDialog'
import type { DocumentData } from '../types/spreadsheet'
import { auth } from '../lib/firebase'
import { useRouter } from 'next/navigation'
import { Plus, FileSpreadsheet, Users, Zap, Shield } from 'lucide-react'

export default function HomePage() {
  const [docs, setDocs] = useState<Array<{ id: string; data: DocumentData }>>([])
  const [showNameDialog, setShowNameDialog] = useState(false)
  const [newDocId, setNewDocId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const colRef = collection(db, 'documents')
    const unsub = fbOnSnapshot(colRef, (snap: any) => {
      const arr: Array<{ id: string; data: DocumentData }> = []
      snap.forEach((d: any) => {
        const data = d.data() as DocumentData
        arr.push({ id: d.id, data })
      })
      setDocs(arr.sort((a, b) => {
        const ta = a.data.updatedAt && typeof (a.data.updatedAt as unknown as { seconds: number }).seconds === 'number' ? (a.data.updatedAt as unknown as { seconds: number }).seconds : 0
        const tb = b.data.updatedAt && typeof (b.data.updatedAt as unknown as { seconds: number }).seconds === 'number' ? (b.data.updatedAt as unknown as { seconds: number }).seconds : 0
        return tb - ta
      }))
    })
    return () => unsub()
  }, [])

  async function createDocument() {
    const user = auth.currentUser
    const userId = user?.uid || 'anonymous'
    const userName = user?.displayName || user?.email || 'Anonymous'
    
    const docRef = await addDoc(collection(db, 'documents'), {
      title: 'Untitled Sheet',
      createdBy: userName,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      cells: {},
      formatting: {},
      frozenRows: 0,
      frozenCols: 0,
      filters: {},
      permissions: {},
      ownerId: userId
    } as any)
    
    router.push(`/editor/${docRef.id}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-2xl shadow-lg mb-6">
          <FileSpreadsheet size={32} className="text-white" />
        </div>
        <h1 className="text-4xl font-bold text-slate-800 mb-3">
          SheetFlow
        </h1>
        <p className="text-lg text-slate-500 max-w-md mx-auto">
          Real-time collaborative spreadsheets with powerful formatting
        </p>
      </div>

      {/* CTA Section */}
      <div className="max-w-3xl mx-auto mb-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-8 relative overflow-hidden">
          {/* Decorative gradient */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-100/50 to-indigo-100/50 rounded-full blur-3xl -mr-16 -mt-16" />
          
          <div className="relative flex items-center justify-between gap-8">
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Get Started</h2>
              <p className="text-slate-500 mb-4">Create a new spreadsheet and start collaborating in real-time</p>
              <div className="flex items-center gap-4 text-sm text-slate-400">
                <span className="flex items-center gap-1">
                  <Zap size={14} className="text-amber-500" /> Fast
                </span>
                <span className="flex items-center gap-1">
                  <Users size={14} className="text-primary-500" /> Collaborative
                </span>
                <span className="flex items-center gap-1">
                  <Shield size={14} className="text-emerald-500" /> Secure
                </span>
              </div>
            </div>
            <button 
              onClick={() => void createDocument()} 
              className="btn-primary flex items-center gap-2 px-6 py-3"
            >
              <Plus size={20} />
              Create New Sheet
            </button>
          </div>
        </div>
      </div>

      {/* Spreadsheets Grid */}
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-1">Your Spreadsheets</h2>
            <p className="text-slate-500 text-sm">{docs.length} document{docs.length !== 1 ? 's' : ''}</p>
          </div>
          <button 
            onClick={() => void createDocument()} 
            className="btn-secondary flex items-center gap-2"
          >
            <Plus size={16} />
            New Sheet
          </button>
        </div>

        {docs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileSpreadsheet size={32} className="text-slate-400" />
            </div>
            <p className="text-slate-700 font-semibold mb-1">No spreadsheets yet</p>
            <p className="text-slate-500 text-sm mb-6">Create your first one to get started</p>
            <button 
              onClick={() => void createDocument()}
              className="btn-primary"
            >
              Create First Sheet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {docs.map(d => (
              <DocumentCard key={d.id} id={d.id} data={d.data} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

