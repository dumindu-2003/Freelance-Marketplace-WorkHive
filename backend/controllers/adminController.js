import User from '../models/User.js';
import Gig from '../models/Gig.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Review from '../models/Review.js';
import Category from '../models/Category.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

export const getAdminStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    freelancers,
    clients,
    totalGigs,
    activeGigs,
    totalOrders,
    completedOrders,
    revenue,
    recentUsers,
    recentOrders,
    monthlyOrders,
  ] = await Promise.all([
    User.countDocuments({ role: { $ne: 'admin' } }),
    User.countDocuments({ role: 'freelancer' }),
    User.countDocuments({ role: 'client' }),
    Gig.countDocuments(),
    Gig.countDocuments({ isActive: true, status: 'approved' }),
    Order.countDocuments(),
    Order.countDocuments({ status: 'completed' }),
    Payment.aggregate([
      { $match: { status: 'succeeded' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    User.find({ role: { $ne: 'admin' } }).sort({ createdAt: -1 }).limit(5).select('name email role avatar createdAt'),
    Order.find().populate('client', 'name').populate('freelancer', 'name').sort({ createdAt: -1 }).limit(8),
    Order.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          revenue: { $sum: '$price' },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 6 },
    ]),
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      freelancers,
      clients,
      totalGigs,
      activeGigs,
      totalOrders,
      completedOrders,
      revenue: revenue[0]?.total || 0,
    },
    recentUsers,
    recentOrders,
    monthlyOrders,
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const query = { role: { $ne: 'admin' } };
  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    users,
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) || 1 },
  });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found.', 404);
  if (user.role === 'admin') throw new AppError('Cannot modify admin accounts.', 403);

  if (req.body.isActive !== undefined) user.isActive = req.body.isActive;
  if (req.body.isVerified !== undefined) user.isVerified = req.body.isVerified;
  await user.save();

  res.json({ success: true, user });
});

export const getAdminGigs = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [gigs, total] = await Promise.all([
    Gig.find(query)
      .populate('seller', 'name email')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Gig.countDocuments(query),
  ]);

  res.json({
    success: true,
    gigs,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) || 1 },
  });
});

export const moderateGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) throw new AppError('Gig not found.', 404);

  const { status, isFeatured, isActive } = req.body;
  if (status) gig.status = status;
  if (isFeatured !== undefined) gig.isFeatured = isFeatured;
  if (isActive !== undefined) gig.isActive = isActive;
  await gig.save();

  res.json({ success: true, gig });
});

export const getAdminOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('client', 'name email')
    .populate('freelancer', 'name email')
    .populate('gig', 'title')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({ success: true, orders });
});

export const getAdminPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find()
    .populate('payer', 'name email')
    .populate('payee', 'name email')
    .populate('order', 'orderNumber title')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({ success: true, payments });
});

export const getReports = asyncHandler(async (req, res) => {
  const [topFreelancers, topGigs, categoryStats] = await Promise.all([
    User.find({ role: 'freelancer' }).sort({ rating: -1, completedOrders: -1 }).limit(10).select('name avatar rating completedOrders totalEarnings'),
    Gig.find({ isActive: true }).sort({ sales: -1 }).limit(10).populate('seller', 'name').select('title sales rating price images'),
    Category.find({ isActive: true }).sort({ gigCount: -1 }),
  ]);

  res.json({ success: true, topFreelancers, topGigs, categoryStats });
});
