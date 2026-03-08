"use client"
import { useEffect, useState, useRef } from 'react'
import { db, collection, doc, setDoc } from '../lib/firebase'
import type { PresenceUser } from '../types/spreadsheet'
import { onSnapshot as fbOnSnapshot } from 'firebase/firestore'

export function usePresence(docId: string | undefined, currentUser: { userId: string; displayName: string; color: string } | null) {
  const [users, setUsers] = useState<PresenceUser[]>([])
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (!docId) return
    const presenceCollectionRef = collection(db, `documents/${docId}/presence`)
    const unsub = fbOnSnapshot(presenceCollectionRef, (snap: any) => {
      const arr: PresenceUser[] = []
      snap.forEach((d: any) => {
        const data = d.data() as { displayName?: string; color?: string; lastSeen?: number }
        arr.push({ userId: d.id, displayName: data.displayName ?? 'Unknown', color: data.color ?? '#888', lastSeen: data.lastSeen ?? 0 })
      })
      const now = Date.now()
      setUsers(arr.filter(u => now - u.lastSeen < 15000))
    })
    return () => unsub()
  }, [docId])

  useEffect(() => {
    if (!docId || !currentUser) return
    const ref = doc(db, `documents/${docId}/presence`, currentUser.userId)
    let mounted = true
    async function heartbeat() {
      if (!currentUser) return
      await setDoc(ref, { displayName: currentUser.displayName, color: currentUser.color, lastSeen: Date.now() })
    }
    void heartbeat()
    const id = setInterval(heartbeat, 5000)
    intervalRef.current = id as unknown as number
    return () => {
      clearInterval(id)
      if (mounted) {
        void setDoc(ref, { lastSeen: 0 })
      }
      mounted = false
    }
  }, [docId, currentUser])

  return { users }
}
