import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Gig from '../models/Gig.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { createNotification } from '../services/notificationService.js';

const recalcRatings = async (gigId, userId) => {
  const gigStats = await Review.aggregate([
    { $match: { gig: gigId } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (gigStats[0]) {
    await Gig.findByIdAndUpdate(gigId, {
      rating: Math.round(gigStats[0].avg * 10) / 10,
      reviewCount: gigStats[0].count,
    });
  }

  const userStats = await Review.aggregate([
    { $match: { reviewee: userId } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (userStats[0]) {
    await User.findByIdAndUpdate(userId, {
      rating: Math.round(userStats[0].avg * 10) / 10,
      reviewCount: userStats[0].count,
    });
  }
};

export const createReview = asyncHandler(async (req, res) => {
  const { orderId, rating, comment } = req.body;

  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found.', 404);
  if (order.status !== 'completed') throw new AppError('You can only review completed orders.', 400);
  if (order.client.toString() !== req.user._id.toString()) {
    throw new AppError('Only the client can leave a review.', 403);
  }

  const exists = await Review.findOne({ order: orderId });
  if (exists) throw new AppError('Review already submitted for this order.', 400);

  const review = await Review.create({
    order: order._id,
    gig: order.gig,
    reviewer: req.user._id,
    reviewee: order.freelancer,
    rating,
    comment,
  });

  await recalcRatings(order.gig, order.freelancer);

  await createNotification({
    recipient: order.freelancer,
    sender: req.user._id,
    type: 'review',
    title: 'New review received',
    message: `${req.user.name} left a ${rating}-star review.`,
    link: `/freelancers/${order.freelancer}`,
    io: req.app.get('io'),
  });

  const populated = await Review.findById(review._id).populate('reviewer', 'name avatar');
  res.status(201).json({ success: true, review: populated });
});

export const respondToReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found.', 404);
  if (review.reviewee.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized.', 403);
  }

  review.response = req.body.response;
  await review.save();

  res.json({ success: true, review });
});

export const getGigReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ gig: req.params.gigId })
    .populate('reviewer', 'name avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, reviews });
});
