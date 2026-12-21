import * as habitRepo from '../repositories/habitRepository.js';
import * as categoryRepo from '../repositories/categoryRepository.js';

// Gets a particular habit using the userId and habitId
const getOwnedHabit = async (userId, habitId) => {
  const habit = await habitRepo.findHabitById(habitId);
  if (!habit) {
    const error = new Error('Habit not found');
    error.statusCode = 404;
    throw error;
  }
  if (habit.userId !== userId) {
    const error = new Error('Forbidden');
    error.statusCode = 403;
    throw error;
  }
  return habit;
};
// Gets a particular habit
export const getHabits = async (userId) => {
  return await habitRepo.findHabitsByUserId(userId);
};


// adds a habit
export const addHabit = async (userId, categoryId, title) => {
  if (!title || title.trim().length === 0) {
    const error = new Error('Habit title cannot be empty');
    error.statusCode = 400;
    throw error;
  }
  if (!categoryId) {
    const error = new Error('categoryId is required');
    error.statusCode = 400;
    throw error;
  }

  // Ensure the category exists and belongs to this user
  const category = await categoryRepo.findCategoryById(categoryId);
  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }
  if (category.userId !== userId) {
    const error = new Error('Forbidden');
    error.statusCode = 403;
    throw error;
  }

  return await habitRepo.createHabit({
    userId,
    categoryId,
    title: title.trim(),
  });
};

export const renameHabit = async (userId, habitId, title) => {
  if (!title || title.trim().length === 0) {
    const error = new Error('Habit title cannot be empty');
    error.statusCode = 400;
    throw error;
  }
  await getOwnedHabit(userId, habitId);
  return await habitRepo.updateHabit(habitId, { title: title.trim() });
};

export const toggleHabit = async (userId, habitId, date) => {
  // Default to today's YYYY-MM-DD (UTC) if no date is supplied
  const targetDate = date || new Date().toISOString().split('T')[0];

  if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
    const error = new Error('Date must be in YYYY-MM-DD format');
    error.statusCode = 400;
    throw error;
  }

  // This thing is like a checkbox, it the checkbox is off, it removes the date from completedDates and if the checkbox is on,
  //  it removes the date from completedDates
  const habit = await getOwnedHabit(userId, habitId);
  const isCompleted = habit.completedDates.includes(targetDate);

  return await habitRepo.toggleHabitDate(habitId, targetDate, isCompleted);
};

export const removeHabit = async (userId, habitId) => {
  await getOwnedHabit(userId, habitId);
  await habitRepo.deleteHabit(habitId);
};