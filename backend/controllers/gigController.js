import Gig from '../models/Gig.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

export const createGig = asyncHandler(async (req, res) => {
  if (req.user.role !== 'freelancer' && req.user.role !== 'admin') {
    throw new AppError('Only freelancers can create gigs.', 403);
  }

  const category = await Category.findById(req.body.category);
  if (!category) throw new AppError('Category not found.', 404);

  const packages = req.body.packages || [];
  const basic = packages.find((p) => p.name === 'basic') || packages[0];

  const gig = await Gig.create({
    ...req.body,
    seller: req.user._id,
    price: basic?.price || req.body.price,
    deliveryTime: basic?.deliveryTime || req.body.deliveryTime,
    status: 'approved',
  });

  await Category.findByIdAndUpdate(category._id, { $inc: { gigCount: 1 } });

  res.status(201).json({ success: true, message: 'Gig created successfully.', gig });
});

export const getGigs = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    minRating,
    deliveryTime,
    sort = 'newest',
    featured,
    page = 1,
    limit = 12,
    seller,
  } = req.query;

  const query = { isActive: true, status: 'approved' };

  if (search) query.$text = { $search: search };
  if (category) query.category = category;
  if (seller) query.seller = seller;
  if (featured === 'true') query.isFeatured = true;

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  if (minRating) query.rating = { $gte: Number(minRating) };
  if (deliveryTime) query.deliveryTime = { $lte: Number(deliveryTime) };

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
    popular: { sales: -1 },
  };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(48, Number(limit));
  const skip = (pageNum - 1) * limitNum;

  const [gigs, total] = await Promise.all([
    Gig.find(query)
      .populate('seller', 'name avatar rating isVerified title')
      .populate('category', 'name slug icon')
      .sort(sortMap[sort] || sortMap.newest)
      .skip(skip)
      .limit(limitNum),
    Gig.countDocuments(query),
  ]);

  res.json({
    success: true,
    gigs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getGigById = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id)
    .populate('seller', 'name avatar rating reviewCount isVerified title bio location responseTime completedOrders')
    .populate('category', 'name slug icon');

  if (!gig || !gig.isActive) throw new AppError('Gig not found.', 404);

  gig.views += 1;
  await gig.save({ validateBeforeSave: false });

  const reviews = await Review.find({ gig: gig._id })
    .populate('reviewer', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(20);

  res.json({ success: true, gig, reviews });
});

export const updateGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) throw new AppError('Gig not found.', 404);

  if (gig.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized to update this gig.', 403);
  }

  const fields = [
    'title',
    'description',
    'category',
    'subcategory',
    'tags',
    'images',
    'packages',
    'price',
    'deliveryTime',
    'faq',
    'isActive',
    'status',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) gig[field] = req.body[field];
  });

  if (req.body.packages?.length) {
    const basic = req.body.packages.find((p) => p.name === 'basic') || req.body.packages[0];
    gig.price = basic.price;
    gig.deliveryTime = basic.deliveryTime;
  }

  await gig.save();
  res.json({ success: true, message: 'Gig updated.', gig });
});

export const deleteGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) throw new AppError('Gig not found.', 404);

  if (gig.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized to delete this gig.', 403);
  }

  gig.isActive = false;
  gig.status = 'paused';
  await gig.save();

  await Category.findByIdAndUpdate(gig.category, { $inc: { gigCount: -1 } });

  res.json({ success: true, message: 'Gig deleted.' });
});

export const getMyGigs = asyncHandler(async (req, res) => {
  const gigs = await Gig.find({ seller: req.user._id })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

  res.json({ success: true, gigs });
});

export const getFeaturedGigs = asyncHandler(async (req, res) => {
  const gigs = await Gig.find({ isActive: true, status: 'approved', isFeatured: true })
    .populate('seller', 'name avatar rating isVerified')
    .populate('category', 'name slug')
    .sort({ rating: -1 })
    .limit(8);

  res.json({ success: true, gigs });
});
