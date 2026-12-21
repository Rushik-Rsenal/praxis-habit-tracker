import * as aiService from '../services/aiService.js';

export const generatePlan = async (req, res, next) => {
  try {
    const { goal } = req.body;
    const result = await aiService.generatePlanFromGoal(req.user.id, goal);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};