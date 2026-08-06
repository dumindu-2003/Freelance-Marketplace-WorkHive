import express from 'express';
import { createReview, respondToReview, getGigReviews } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, createReview);
router.put('/:id/respond', protect, respondToReview);
router.get('/gig/:gigId', getGigReviews);

export default router;
