import express from 'express';
import {
  getFreelancers,
  getUserProfile,
  updateProfile,
  toggleSaveGig,
  toggleSaveFreelancer,
  getDashboardStats,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { updateProfileValidator } from '../validators/authValidators.js';

const router = express.Router();

router.get('/freelancers', getFreelancers);
router.get('/dashboard', protect, getDashboardStats);
router.get('/:id', getUserProfile);
router.put('/profile', protect, updateProfileValidator, validate, updateProfile);
router.post('/save-gig/:gigId', protect, toggleSaveGig);
router.post('/save-freelancer/:freelancerId', protect, toggleSaveFreelancer);

export default router;
