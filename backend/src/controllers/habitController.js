import * as habitService from '../services/habitService.js';

export const getHabits = async (req, res, next) => {
  try {
    const habits = await habitService.getHabits(req.user.id);
    res.status(200).json(habits);
  } catch (err) {
    next(err);
  }
};

export const createHabit = async (req, res, next) => {
  try {
    const { categoryId, title } = req.body;
    const habit = await habitService.addHabit(req.user.id, categoryId, title);
    res.status(201).json(habit);
  } catch (err) {
    next(err);
  }
};

export const updateHabit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const updated = await habitService.renameHabit(req.user.id, id, title);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

export const toggleHabit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { date } = req.body || {};
    const updated = await habitService.toggleHabit(req.user.id, id, date);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

export const deleteHabit = async (req, res, next) => {
  try {
    const { id } = req.params;
    await habitService.removeHabit(req.user.id, id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};