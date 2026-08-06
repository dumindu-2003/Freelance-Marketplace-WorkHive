import express from 'express';
import {
  createGig,
  getGigs,
  getGigById,
  updateGig,
  deleteGig,
  getMyGigs,
  getFeaturedGigs,
} from '../controllers/gigController.js';
import { protect, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { createGigValidator } from '../validators/gigValidators.js';

const router = express.Router();

router.get('/', getGigs);
router.get('/featured', getFeaturedGigs);
router.get('/mine', protect, authorize('freelancer', 'admin'), getMyGigs);
router.get('/:id', getGigById);
router.post('/', protect, authorize('freelancer', 'admin'), createGigValidator, validate, createGig);
router.put('/:id', protect, updateGig);
router.delete('/:id', protect, deleteGig);

export default router;
