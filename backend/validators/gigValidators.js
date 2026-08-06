import { body } from 'express-validator';

export const createGigValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('price').isFloat({ min: 5 }).withMessage('Price must be at least $5'),
  body('deliveryTime').isInt({ min: 1 }).withMessage('Delivery time must be at least 1 day'),
  body('images').isArray({ min: 1 }).withMessage('At least one image is required'),
  body('packages').isArray({ min: 1 }).withMessage('At least one package is required'),
];
