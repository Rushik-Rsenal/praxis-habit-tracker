import { FieldValue } from 'firebase-admin/firestore';
import { db } from '../config/firebase.js';

// Talks to the habits collection in Firestore, 
// storing userId, categoryId, title, and a completedDates array (e.g., ["2026-12-19"]) 
// so toggling today on/off is a single atomic update.

// Get the habits collection
const collection = db.collection('habits');

// find the particular habit using a given collection
export const findHabitsByUserId = async (userId) => {
  const snapshot = await collection.where('userId', '==', userId).get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// find the habit by a given id
export const findHabitById = async (habitId) => {
  // gets the document with a particular habitId
  const doc = await collection.doc(habitId).get();

  // if the document with the parituclar habitId does not exist, we return null
  if (!doc.exists) return null;

  // make a copy of the object using document id and the rest of the data
  return { id: doc.id, ...doc.data() };
};

// we create a habit 
export const createHabit = async ({ userId, categoryId, title }) => {
  // Create a newHabit with the passed in userId, categoryId, and titles
  const newHabit = {
    userId,
    categoryId,
    title,
    completedDates: [],
    createdAt: new Date().toISOString(),
  };

  // We add the the new habit to the collection
  const docRef = await collection.add(newHabit);

  // We return the id with a copy of the newHabit
  return { id: docRef.id, ...newHabit };
};

export const updateHabit = async (habitId, updates) => {
  // we get the document with the particular habitId
  const docRef = collection.doc(habitId);

  // We update the docRef using the updates object
  await docRef.update(updates);

  // We then use use docRef.get() to get the document with the updated fields
  const updated = await docRef.get();

  // We return this document with the updated id and the updated fields
  console.log({ id: updated.id, ...updated.data()})
  console.log({...updated.data()})
  return { id: updated.id, ...updated.data() };
};

export const toggleHabitDate = async (habitId, date, isCurrentlyCompleted) => {
  // gets the document with the parituclar habitId
  const docRef = collection.doc(habitId);

  // updates the document';s completed date field based on the isCurrentlyComleted parameter
  // if the habit is completed on the given date (isCurrentlyCompleted is True) -> Then we remove this date from the list (Unchecking the checkbox)
  // if the habit is not completed on the given date (isCurrentlyCompleted is True) -> Then we add this date to the list (Checking the checkbox)
  
  await docRef.update({
    completedDates: isCurrentlyCompleted
      ? FieldValue.arrayRemove(date)
      : FieldValue.arrayUnion(date),
  });

  // We get the reference to the updated document
  const updated = await docRef.get();

  // return the id, and data of the updated document
  return { id: updated.id, ...updated.data() };
};

// Delete the habit given the habitId
export const deleteHabit = async (habitId) => {
  await collection.doc(habitId).delete();
};

// deletes all habits givne a category id
export const deleteHabitsByCategoryId = async (categoryId) => {
  // Get the habits that belong to a certain category
  const snapshot = await collection.where('categoryId', '==', categoryId).get();
  
  // We are going to be deleting multiple categories
  // We aim to be ensure Atomicity: All or Nothing
  // Either we delete all habits belonging to a particular category or none at all.
  // We should never delete some habits in a category but keep the other habits.
  const batch = db.batch();

  // Deletes the doucments that are in the snapshot from actual datastore 
  // (Delete habits belonging to particular cateogry)
  // batch.delete adds a delete instruction for each habit to the queue
  snapshot.docs.forEach((doc) => batch.delete(doc.ref));

  // Sends the entire queue to FIrestore in a single network request
  await batch.commit();
};