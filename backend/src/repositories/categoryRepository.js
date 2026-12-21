import { db } from '../config/firebase.js';

// This Repository file actually interacts with the database
// If we ever switch to a different DB, we would only have to rewrite the repository files 
// - the services and controller can stay the same

// Connect to Firestore categories collection
const collection = db.collection('categories');

// createCategory writes a new document to Firestore and returns it with generated id
export const createCategory = async ({ userId, name }) => {
  const newDoc = {
    userId,
    name,
    createdAt: new Date().toISOString(),
  };
  const docRef = await collection.add(newDoc);
  return { id: docRef.id, ...newDoc };
};

// queries the Firestore for a user's categories and maps the raw Firestore snapshot to plain JS Objects
export const findCategoriesByUserId = async (userId) => {
  // Gets the user's categories
  const snapshot = await collection.where('userId', '==', userId).get();
  
  // maps the raw Firestore snapshot into plain JS objects
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};


// Finds the category byt categoryID
export const findCategoryById = async (categoryId) => {
  // get the categoryId
  const docSnap = await collection.doc(categoryId).get();

  // if the category with the specified id is not found, return null
  if (!docSnap.exists) return null;

  // if the category does exist, then we return a JS object
  return { id: docSnap.id, ...docSnap.data() };
};

// updateCategory
// updates is a JavaScript object containing the fields you want to change on the firestore document

export const updateCategory = async (categoryId, updates) => {
  const docRef = collection.doc(categoryId);
  await docRef.update(updates);
  const updated = await docRef.get();
  return { id: updated.id, ...updated.data() };
};

export const deleteCategory = async (categoryId) => {
  await collection.doc(categoryId).delete();
};