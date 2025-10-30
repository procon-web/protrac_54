import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  addDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query,
  DocumentData,
  QueryConstraint,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';
import { getFirebaseDb } from '@/config/firebase';

export type CollectionName = 
  | 'users' 
  | 'projects' 
  | 'dailyReports' 
  | 'defects' 
  | 'designIssues' 
  | 'safetyReports' 
  | 'resources' 
  | 'documents' 
  | 'progressTracker' 
  | 'divisions' 
  | 'categories' 
  | 'trades' 
  | 'companies' 
  | 'buildings' 
  | 'todos' 
  | 'announcements';

export class FirebaseService {
  private db = getFirebaseDb();

  async getAll<T = DocumentData>(collectionName: CollectionName): Promise<T[]> {
    try {
      console.log(`Fetching all documents from ${collectionName}...`);
      const collectionRef = collection(this.db, collectionName);
      const snapshot = await getDocs(collectionRef);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
      console.log(`Fetched ${data.length} documents from ${collectionName}`);
      return data;
    } catch (error) {
      console.error(`Error fetching ${collectionName}:`, error);
      throw error;
    }
  }

  async getById<T = DocumentData>(collectionName: CollectionName, id: string): Promise<T | null> {
    try {
      console.log(`Fetching document ${id} from ${collectionName}...`);
      const docRef = doc(this.db, collectionName, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        console.log(`Document ${id} found in ${collectionName}`);
        return { id: docSnap.id, ...docSnap.data() } as T;
      } else {
        console.log(`Document ${id} not found in ${collectionName}`);
        return null;
      }
    } catch (error) {
      console.error(`Error fetching document ${id} from ${collectionName}:`, error);
      throw error;
    }
  }

  async query<T = DocumentData>(
    collectionName: CollectionName, 
    ...constraints: QueryConstraint[]
  ): Promise<T[]> {
    try {
      console.log(`Querying ${collectionName} with ${constraints.length} constraints...`);
      const collectionRef = collection(this.db, collectionName);
      const q = query(collectionRef, ...constraints);
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
      console.log(`Query returned ${data.length} documents from ${collectionName}`);
      return data;
    } catch (error) {
      console.error(`Error querying ${collectionName}:`, error);
      throw error;
    }
  }

  async add<T = DocumentData>(collectionName: CollectionName, data: Omit<T, 'id'>): Promise<string> {
    try {
      console.log(`Adding document to ${collectionName}...`);
      const collectionRef = collection(this.db, collectionName);
      const dataWithTimestamp = {
        ...data,
        createdAt: serverTimestamp(),
        modifiedAt: serverTimestamp(),
      };
      const docRef = await addDoc(collectionRef, dataWithTimestamp);
      console.log(`Document added to ${collectionName} with ID: ${docRef.id}`);
      return docRef.id;
    } catch (error) {
      console.error(`Error adding document to ${collectionName}:`, error);
      throw error;
    }
  }

  async set<T = DocumentData>(collectionName: CollectionName, id: string, data: Omit<T, 'id'>): Promise<void> {
    try {
      console.log(`Setting document ${id} in ${collectionName}...`);
      const docRef = doc(this.db, collectionName, id);
      const dataWithTimestamp = {
        ...data,
        modifiedAt: serverTimestamp(),
      };
      await setDoc(docRef, dataWithTimestamp, { merge: true });
      console.log(`Document ${id} set in ${collectionName}`);
    } catch (error) {
      console.error(`Error setting document ${id} in ${collectionName}:`, error);
      throw error;
    }
  }

  async update<T = Partial<DocumentData>>(collectionName: CollectionName, id: string, data: T): Promise<void> {
    try {
      console.log(`Updating document ${id} in ${collectionName}...`);
      const docRef = doc(this.db, collectionName, id);
      const dataWithTimestamp = {
        ...data,
        modifiedAt: serverTimestamp(),
      };
      await updateDoc(docRef, dataWithTimestamp);
      console.log(`Document ${id} updated in ${collectionName}`);
    } catch (error) {
      console.error(`Error updating document ${id} in ${collectionName}:`, error);
      throw error;
    }
  }

  async delete(collectionName: CollectionName, id: string): Promise<void> {
    try {
      console.log(`Deleting document ${id} from ${collectionName}...`);
      const docRef = doc(this.db, collectionName, id);
      await deleteDoc(docRef);
      console.log(`Document ${id} deleted from ${collectionName}`);
    } catch (error) {
      console.error(`Error deleting document ${id} from ${collectionName}:`, error);
      throw error;
    }
  }

  async batchWrite(operations: {
    type: 'add' | 'set' | 'update' | 'delete';
    collectionName: CollectionName;
    id?: string;
    data?: any;
  }[]): Promise<void> {
    try {
      console.log(`Performing batch write with ${operations.length} operations...`);
      const batch = writeBatch(this.db);

      for (const operation of operations) {
        if (operation.type === 'delete' && operation.id) {
          const docRef = doc(this.db, operation.collectionName, operation.id);
          batch.delete(docRef);
        } else if (operation.type === 'set' && operation.id && operation.data) {
          const docRef = doc(this.db, operation.collectionName, operation.id);
          batch.set(docRef, { ...operation.data, modifiedAt: serverTimestamp() }, { merge: true });
        } else if (operation.type === 'update' && operation.id && operation.data) {
          const docRef = doc(this.db, operation.collectionName, operation.id);
          batch.update(docRef, { ...operation.data, modifiedAt: serverTimestamp() });
        }
      }

      await batch.commit();
      console.log(`Batch write completed successfully`);
    } catch (error) {
      console.error(`Error performing batch write:`, error);
      throw error;
    }
  }

  async bulkImport<T = DocumentData>(collectionName: CollectionName, data: T[]): Promise<number> {
    try {
      console.log(`Bulk importing ${data.length} documents to ${collectionName}...`);
      let imported = 0;
      
      const BATCH_SIZE = 500;
      for (let i = 0; i < data.length; i += BATCH_SIZE) {
        const batch = writeBatch(this.db);
        const chunk = data.slice(i, i + BATCH_SIZE);
        
        for (const item of chunk) {
          const itemWithId = item as any;
          const id = itemWithId.id || doc(collection(this.db, collectionName)).id;
          const docRef = doc(this.db, collectionName, id);
          const { id: _, ...dataWithoutId } = itemWithId;
          batch.set(docRef, { 
            ...dataWithoutId, 
            createdAt: serverTimestamp(),
            modifiedAt: serverTimestamp()
          }, { merge: true });
        }
        
        await batch.commit();
        imported += chunk.length;
        console.log(`Imported ${imported}/${data.length} documents...`);
      }

      console.log(`Bulk import completed: ${imported} documents imported to ${collectionName}`);
      return imported;
    } catch (error) {
      console.error(`Error bulk importing to ${collectionName}:`, error);
      throw error;
    }
  }

  async bulkDelete(collectionName: CollectionName, ids: string[]): Promise<number> {
    try {
      console.log(`Bulk deleting ${ids.length} documents from ${collectionName}...`);
      let deleted = 0;
      
      const BATCH_SIZE = 500;
      for (let i = 0; i < ids.length; i += BATCH_SIZE) {
        const batch = writeBatch(this.db);
        const chunk = ids.slice(i, i + BATCH_SIZE);
        
        for (const id of chunk) {
          const docRef = doc(this.db, collectionName, id);
          batch.delete(docRef);
        }
        
        await batch.commit();
        deleted += chunk.length;
        console.log(`Deleted ${deleted}/${ids.length} documents...`);
      }

      console.log(`Bulk delete completed: ${deleted} documents deleted from ${collectionName}`);
      return deleted;
    } catch (error) {
      console.error(`Error bulk deleting from ${collectionName}:`, error);
      throw error;
    }
  }

  async syncToFirebase<T = DocumentData>(collectionName: CollectionName, localData: T[]): Promise<void> {
    try {
      console.log(`Syncing ${localData.length} records to Firebase ${collectionName}...`);
      
      const existingDocs = await this.getAll(collectionName);
      const existingIds = new Set(existingDocs.map((doc: any) => doc.id));
      
      const toUpdate = localData.filter((item: any) => existingIds.has(item.id));
      const toCreate = localData.filter((item: any) => !existingIds.has(item.id));
      
      console.log(`Creating ${toCreate.length} new records, updating ${toUpdate.length} existing records...`);
      
      if (toCreate.length > 0) {
        await this.bulkImport(collectionName, toCreate);
      }
      
      if (toUpdate.length > 0) {
        await this.bulkImport(collectionName, toUpdate);
      }
      
      console.log(`Sync completed for ${collectionName}`);
    } catch (error) {
      console.error(`Error syncing to Firebase ${collectionName}:`, error);
      throw error;
    }
  }
}

export const firebaseService = new FirebaseService();
