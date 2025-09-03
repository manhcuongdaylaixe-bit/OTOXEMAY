import { firestore } from './config';

/**
 * DatabaseService - Chỉ xử lý Firestore database operations
 * Không xử lý Authentication hoặc business logic
 */
class DatabaseService {
  constructor() {
    this.firestore = firestore();
  }

  // Collections
  COLLECTIONS = {
    USERS: 'users',
  };

  // Helper method to get collection reference
  getCollection(collectionName) {
    return this.firestore.collection(collectionName);
  }

  // Helper method to get document reference
  getDocumentRef(collectionName, docId) {
    return this.firestore.collection(collectionName).doc(docId);
  }

  // Create document
  async createDocument(collectionName, docId, data) {
    try {
      const docRef = this.getDocumentRef(collectionName, docId);
      await docRef.set({
        ...data,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      return { success: true, id: docId };
    } catch (error) {
      console.error(`Error creating document in ${collectionName}:`, error);
      throw error;
    }
  }

  // Get document by ID
  async getDocument(collectionName, docId) {
    try {
      const doc = await this.firestore
        .collection(collectionName)
        .doc(docId)
        .get();

      if (!doc.exists) {
        return { exists: false, data: null };
      }

      return {
        exists: true,
        data: { id: doc.id, ...doc.data() }
      };
    } catch (error) {
      console.error(`Error getting document from ${collectionName}:`, error);
      throw error;
    }
  }

  // Update document
  async updateDocument(collectionName, docId, data) {
    try {
      const docRef = this.getDocumentRef(collectionName, docId);
      await docRef.update({
        ...data,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      return { success: true };
    } catch (error) {
      console.error(`Error updating document in ${collectionName}:`, error);
      throw error;
    }
  }

  // Delete document
  async deleteDocument(collectionName, docId) {
    try {
      await this.getDocumentRef(collectionName, docId).delete();
      return { success: true };
    } catch (error) {
      console.error(`Error deleting document from ${collectionName}:`, error);
      throw error;
    }
  }

  // Query documents with where clause
  async queryDocuments(collectionName, conditions = [], limit = null, orderBy = null) {
    try {
      let query = this.getCollection(collectionName);

      // Apply where conditions
      conditions.forEach(condition => {
        const [field, operator, value] = condition;
        query = query.where(field, operator, value);
      });

      // Apply order by
      if (orderBy) {
        const [field, direction = 'asc'] = orderBy;
        query = query.orderBy(field, direction);
      }

      // Apply limit
      if (limit) {
        query = query.limit(limit);
      }

      const snapshot = await query.get();
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error(`Error querying documents from ${collectionName}:`, error);
      throw error;
    }
  }

  // Batch operations
  async batchWrite(operations) {
    try {
      const batch = this.firestore.batch();

      operations.forEach(operation => {
        const { type, collectionName, docId, data } = operation;
        const docRef = this.getDocumentRef(collectionName, docId);

        switch (type) {
          case 'set':
            batch.set(docRef, {
              ...data,
              createdAt: firestore.FieldValue.serverTimestamp(),
              updatedAt: firestore.FieldValue.serverTimestamp(),
            });
            break;
          case 'update':
            batch.update(docRef, {
              ...data,
              updatedAt: firestore.FieldValue.serverTimestamp(),
            });
            break;
          case 'delete':
            batch.delete(docRef);
            break;
        }
      });

      await batch.commit();
      return { success: true };
    } catch (error) {
      console.error('Error performing batch write:', error);
      throw error;
    }
  }

  // Transaction
  async runTransaction(updateFunction) {
    try {
      return await this.firestore.runTransaction(updateFunction);
    } catch (error) {
      console.error('Error running transaction:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new DatabaseService();
