import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Notification } from '@/hooks/useNotifications'

/**
 * Create a user joined notification
 */
export async function createUserJoinedNotification(
  userId: string,
  userName: string,
  sheetId: string
) {
  try {
    await addDoc(collection(db, 'notifications'), {
      userId,
      type: 'user_joined',
      title: `${userName} joined`,
      message: `${userName} started editing this sheet`,
      read: false,
      sheetId,
      createdAt: serverTimestamp(),
    } as Omit<Notification, 'id'>)
  } catch (error) {
    console.error('Error creating user joined notification:', error)
  }
}

/**
 * Create a cell edited notification
 */
export async function createCellEditedNotification(
  userId: string,
  editorName: string,
  cellRef: string,
  sheetId: string,
  sheetName: string
) {
  try {
    await addDoc(collection(db, 'notifications'), {
      userId,
      type: 'cell_edited',
      title: `${editorName} edited ${cellRef}`,
      message: `${editorName} made changes to ${cellRef} in "${sheetName}"`,
      read: false,
      sheetId,
      data: { cellRef, editorName },
      createdAt: serverTimestamp(),
    } as Omit<Notification, 'id'>)
  } catch (error) {
    console.error('Error creating cell edited notification:', error)
  }
}

/**
 * Create a sheet shared notification
 */
export async function createSheetSharedNotification(
  userId: string,
  sharedByName: string,
  sheetId: string,
  sheetName: string
) {
  try {
    await addDoc(collection(db, 'notifications'), {
      userId,
      type: 'sheet_shared',
      title: `${sharedByName} shared a sheet with you`,
      message: `"${sheetName}" has been shared with you`,
      read: false,
      sheetId,
      data: { sharedByName, sheetName },
      createdAt: serverTimestamp(),
    } as Omit<Notification, 'id'>)
  } catch (error) {
    console.error('Error creating sheet shared notification:', error)
  }
}

/**
 * Create a collaborator added notification
 */
export async function createCollaboratorAddedNotification(
  userId: string,
  addedByName: string,
  sheetId: string,
  sheetName: string,
  permission: 'view' | 'edit'
) {
  try {
    await addDoc(collection(db, 'notifications'), {
      userId,
      type: 'collaborator_added',
      title: `${addedByName} added you as a ${permission}er`,
      message: `You now have ${permission} access to "${sheetName}"`,
      read: false,
      sheetId,
      data: { addedByName, sheetName, permission },
      createdAt: serverTimestamp(),
    } as Omit<Notification, 'id'>)
  } catch (error) {
    console.error('Error creating collaborator added notification:', error)
  }
}

/**
 * Create a comment notification
 */
export async function createCommentNotification(
  userId: string,
  commenterName: string,
  commentText: string,
  sheetId: string,
  sheetName: string
) {
  try {
    await addDoc(collection(db, 'notifications'), {
      userId,
      type: 'comment',
      title: `${commenterName} commented`,
      message: commentText.substring(0, 100),
      read: false,
      sheetId,
      data: { commenterName, commentText },
      createdAt: serverTimestamp(),
    } as Omit<Notification, 'id'>)
  } catch (error) {
    console.error('Error creating comment notification:', error)
  }
}
