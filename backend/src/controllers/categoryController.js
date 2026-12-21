import * as categoryService from '../services/categoryService.js';

// controller is the HTTP translation layer
// It takes incoming Express requests and extracts whatever is needed and calls the service layer

// Controller handles HTTP requests/ responses 
export const create = async (req, res, next) => {
  // Pulls the name for req.body and userID from req.user.id
  try {
    const { name } = req.body;
    const userId = req.user.id; // Will come from authMiddleware

    // calls the categoryService.addCategory(userId, names)
    const category = await categoryService.addCategory(userId, name);
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};

export const getAll = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const categories = await categoryService.getUserCategories(userId);
    res.status(200).json(categories);
  } catch (err) {
    next(err);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const category = await categoryService.getCategoryById(req.user.id, req.params.id);
    res.status(200).json(category);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const { name } = req.body;
    const updated = await categoryService.renameCategory(req.user.id, req.params.id, name);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    await categoryService.removeCategory(req.user.id, req.params.id);
    res.status(204).send(); // 204 No Content = deleted successfully
  } catch (err) {
    next(err);
  }
};