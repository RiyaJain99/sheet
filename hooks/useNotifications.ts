import { useEffect, useState, useCallback } from 'react'
import { useAuth } from './useAuth'
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface Notification {
  id: string
  userId: string
  type: 'user_joined' | 'cell_edited' | 'sheet_shared' | 'collaborator_added' | 'comment'
  title: string
  message: string
  read: boolean
  sheetId: string
  createdAt?: { seconds?: number; nanoseconds?: number }
  data?: Record<string, any>
}

export function useNotifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)

  // Listen to notifications in real-time
  useEffect(() => {
    if (!user?.uid) {
      setLoading(false)
      return
    }

    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      )

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const notifData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        } as Notification))
        
        setNotifications(notifData)
        setUnreadCount(notifData.filter((n) => !n.read).length)
        setLoading(false)
      })

      return () => unsubscribe()
    } catch (error) {
      console.error('Error listening to notifications:', error)
      setLoading(false)
    }
  }, [user?.uid])

  // Mark notification as read
  const markAsRead = useCallback(
    async (notificationId: string) => {
      if (!user?.uid) return

      try {
        const docRef = doc(db, 'notifications', notificationId)
        await updateDoc(docRef, { read: true })
      } catch (error) {
        console.error('Error marking notification as read:', error)
      }
    },
    [user?.uid]
  )

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    if (!user?.uid) return

    try {
      const unreadNotifications = notifications.filter((n) => !n.read)
      await Promise.all(
        unreadNotifications.map((n) =>
          updateDoc(doc(db, 'notifications', n.id), { read: true })
        )
      )
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
    }
  }, [notifications, user?.uid])

  // Add notification (used by other parts of the app)
  const addNotification = useCallback(
    async (userId: string, notification: Omit<Notification, 'id'>) => {
      try {
        const notifRef = collection(db, 'notifications')
        await addDoc(notifRef, {
          ...notification,
          createdAt: serverTimestamp(),
        })
      } catch (error) {
        console.error('Error adding notification:', error)
      }
    },
    []
  )

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    addNotification,
  }
}
