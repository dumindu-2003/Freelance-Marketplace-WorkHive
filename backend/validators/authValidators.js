import { body } from 'express-validator';

export const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 60 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['client', 'freelancer'])
    .withMessage('Role must be client or freelancer'),
];

export const loginValidator = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const updateProfileValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }),
  body('title').optional().trim().isLength({ max: 120 }),
  body('bio').optional().trim().isLength({ max: 2000 }),
  body('hourlyRate').optional().isFloat({ min: 0 }),
];
