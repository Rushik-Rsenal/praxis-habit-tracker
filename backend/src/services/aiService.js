import { GoogleGenAI } from '@google/genai';
import * as categoryRepo from '../repositories/categoryRepository.js';
import * as habitRepo from '../repositories/habitRepository.js';

const ai = new GoogleGenAI({}); // Reads process.env.GOOGLE_API_KEY automatically

const planSchema = {
  type: 'object',
  properties: {
    categoryName: {
      type: 'string',
      description: 'A short, clean category name for this goal (1-3 words).',
    },
    habits: {
      type: 'array',
      description: '3 to 6 concrete, daily, checkable habit titles.',
      items: {
        type: 'string',
      },
    },
  },
  required: ['categoryName', 'habits'],
  additionalProperties: false,
};

export const generatePlanFromGoal = async (userId, goal) => {
  if (!goal || !goal.trim()) {
    const err = new Error('Goal is required');
    err.status = 400;
    throw err;
  }

  // 1. Ask Gemini for structured JSON matching planSchema
  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash',
    system_instruction:
      'You are a practical habit coach. Turn the user goal into one short category name and 3 to 6 specific, realistic daily habits.',
    input: `Goal: ${goal.trim()}`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: planSchema,
    },
  });

  const plan = JSON.parse(interaction.output_text);

  // 2. Reuse your existing repositories to persist the category & habits
  const category = await categoryRepo.createCategory({userId, name: plan.categoryName});

  const habits = await Promise.all(
    plan.habits.map((title) => habitRepo.createHabit({userId, categoryId: category.id, title, completedDates: []}))
  );

  return { category, habits };
};