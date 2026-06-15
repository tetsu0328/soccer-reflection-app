import { collection, addDoc, getDocs, orderBy, query, where, Timestamp } from 'firebase/firestore'
import { db } from './firebase'
import type { ReflectionRecord } from './types'

export async function saveReflection(data: Omit<ReflectionRecord, 'id' | 'createdAt'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'reflections'), {
    ...data,
    createdAt: Timestamp.now(),
  })
  return docRef.id
}

export async function getReflections(player?: string): Promise<ReflectionRecord[]> {
  const q = player
    ? query(collection(db, 'reflections'), where('player', '==', player), orderBy('createdAt', 'desc'))
    : query(collection(db, 'reflections'), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      ...data,
      createdAt: (data.createdAt as Timestamp).toDate(),
    } as ReflectionRecord
  })
}
