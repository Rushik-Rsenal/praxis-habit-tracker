import * as categoryRepo from '../repositories/categoryRepository.js';
import * as habitRepo from '../repositories/habitRepository.js';

// Services = Contains Business Logic and Validation
// addCategory enforces a business rule that category name cannot be empty
// 
export const addCategory = async (userId, name) => {
  // Check if the name is empty or not given
  if (!name || name.trim().length === 0) {
    // throw an error if empty
    const error = new Error('Category name cannot be empty');
    error.statusCode = 400;
    throw error;
  }

  // If the name is not empty, a category is saved throught the categoryRepo.createCategory
  return await categoryRepo.createCategory({ userId, name: name.trim() });
};

// Delegates the feching of a user's category to findCategoriesByUserId 
export const getUserCategories = async (userId) => {
  return await categoryRepo.findCategoriesByUserId(userId);
};

// Helper: ensures the category exists and belongs to the logged-in user
const getOwnedCategory = async (userId, categoryId) => {
  // Get the category using categoryId
  const category = await categoryRepo.findCategoryById(categoryId);
  
  // Check if the category exists
  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }

  // If the category.userId does not match the given userId, then the user does not own the category
  if (category.userId !== userId) {
    const error = new Error('Forbidden: you do not own this category');
    error.statusCode = 403;
    throw error;
  }
  return category;
};

// This is just gets the category given the categoryId
export const getCategoryById = async (userId, categoryId) => {
  return await getOwnedCategory(userId, categoryId);
};

// We renameCategory 
export const renameCategory = async (userId, categoryId, name) => {
  if (!name || name.trim().length === 0) {
    const error = new Error('Category name cannot be empty');
    error.statusCode = 400;
    throw error;
  }
  await getOwnedCategory(userId, categoryId);
  return await categoryRepo.updateCategory(categoryId, { name: name.trim() });
};

export const removeCategory = async (userId, categoryId) => {
  // gets a category using categoryId
  await getOwnedCategory(userId, categoryId);

  // deletes all habits in a particular category
  await habitRepo.deleteHabitsByCategoryId(categoryId);

  // deletes the category
  await categoryRepo.deleteCategory(categoryId);
};