import User from '../models/User.js';
import Gig from '../models/Gig.js';
import Review from '../models/Review.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

export const getFreelancers = asyncHandler(async (req, res) => {
  const {
    search,
    skills,
    minRate,
    maxRate,
    minRating,
    sort = 'rating',
    page = 1,
    limit = 12,
  } = req.query;

  const query = { role: 'freelancer', isActive: true };

  if (search) {
    query.$text = { $search: search };
  }

  if (skills) {
    const skillList = skills.split(',').map((s) => s.trim());
    query.skills = { $in: skillList };
  }

  if (minRate || maxRate) {
    query.hourlyRate = {};
    if (minRate) query.hourlyRate.$gte = Number(minRate);
    if (maxRate) query.hourlyRate.$lte = Number(maxRate);
  }

  if (minRating) query.rating = { $gte: Number(minRating) };

  const sortMap = {
    rating: { rating: -1 },
    newest: { createdAt: -1 },
    rate_asc: { hourlyRate: 1 },
    rate_desc: { hourlyRate: -1 },
  };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Number(limit));
  const skip = (pageNum - 1) * limitNum;

  const [freelancers, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort(sortMap[sort] || sortMap.rating)
      .skip(skip)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    freelancers,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user || !user.isActive) throw new AppError('User not found.', 404);

  const [gigs, reviews] = await Promise.all([
    Gig.find({ seller: user._id, isActive: true, status: 'approved' })
      .populate('category', 'name slug')
      .sort({ createdAt: -1 }),
    Review.find({ reviewee: user._id })
      .populate('reviewer', 'name avatar')
      .populate('gig', 'title')
      .sort({ createdAt: -1 })
      .limit(20),
  ]);

  res.json({ success: true, user, gigs, reviews });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = [
    'name',
    'title',
    'bio',
    'skills',
    'languages',
    'experience',
    'education',
    'portfolio',
    'location',
    'phone',
    'website',
    'hourlyRate',
    'avatar',
    'coverImage',
    'responseTime',
    'darkMode',
  ];

  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });

  const user = await User.findById(req.user._id);
  Object.assign(user, updates);
  user.calculateProfileCompletion();
  await user.save();

  res.json({ success: true, message: 'Profile updated.', user });
});

export const toggleSaveGig = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const gigId = req.params.gigId;
  const index = user.savedGigs.findIndex((id) => id.toString() === gigId);

  if (index > -1) {
    user.savedGigs.splice(index, 1);
    await Gig.findByIdAndUpdate(gigId, { $inc: { favorites: -1 } });
  } else {
    user.savedGigs.push(gigId);
    await Gig.findByIdAndUpdate(gigId, { $inc: { favorites: 1 } });
  }

  await user.save();
  res.json({
    success: true,
    saved: index === -1,
    savedGigs: user.savedGigs,
  });
});

export const toggleSaveFreelancer = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const freelancerId = req.params.freelancerId;
  const index = user.savedFreelancers.findIndex((id) => id.toString() === freelancerId);

  if (index > -1) {
    user.savedFreelancers.splice(index, 1);
  } else {
    user.savedFreelancers.push(freelancerId);
  }

  await user.save();
  res.json({
    success: true,
    saved: index === -1,
    savedFreelancers: user.savedFreelancers,
  });
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const Order = (await import('../models/Order.js')).default;
  const Notification = (await import('../models/Notification.js')).default;

  const userId = req.user._id;
  const role = req.user.role;

  if (role === 'freelancer') {
    const [activeOrders, completedOrders, gigs, earnings, recentOrders, notifications] =
      await Promise.all([
        Order.countDocuments({ freelancer: userId, status: { $in: ['paid', 'in_progress', 'delivered', 'revision'] } }),
        Order.countDocuments({ freelancer: userId, status: 'completed' }),
        Gig.countDocuments({ seller: userId, isActive: true }),
        Order.aggregate([
          { $match: { freelancer: userId, status: 'completed' } },
          { $group: { _id: null, total: { $sum: '$price' } } },
        ]),
        Order.find({ freelancer: userId })
          .populate('client', 'name avatar')
          .populate('gig', 'title images')
          .sort({ createdAt: -1 })
          .limit(5),
        Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(5),
      ]);

    return res.json({
      success: true,
      stats: {
        activeOrders,
        completedOrders,
        gigs,
        earnings: earnings[0]?.total || 0,
        rating: req.user.rating,
        profileCompletion: req.user.profileCompletion,
      },
      recentOrders,
      notifications,
    });
  }

  if (role === 'client') {
    const [activeOrders, completedOrders, totalSpent, recentOrders, notifications] =
      await Promise.all([
        Order.countDocuments({ client: userId, status: { $in: ['paid', 'in_progress', 'delivered', 'revision'] } }),
        Order.countDocuments({ client: userId, status: 'completed' }),
        Order.aggregate([
          { $match: { client: userId, paymentStatus: 'paid' } },
          { $group: { _id: null, total: { $sum: '$price' } } },
        ]),
        Order.find({ client: userId })
          .populate('freelancer', 'name avatar')
          .populate('gig', 'title images')
          .sort({ createdAt: -1 })
          .limit(5),
        Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(5),
      ]);

    return res.json({
      success: true,
      stats: {
        activeOrders,
        completedOrders,
        totalSpent: totalSpent[0]?.total || 0,
        savedGigs: req.user.savedGigs?.length || 0,
        profileCompletion: req.user.profileCompletion,
      },
      recentOrders,
      notifications,
    });
  }

  res.json({ success: true, stats: {} });
});
