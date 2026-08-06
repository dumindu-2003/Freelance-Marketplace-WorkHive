import Order from '../models/Order.js';
import Gig from '../models/Gig.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { createNotification } from '../services/notificationService.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { gigId, packageType = 'basic', requirements = '' } = req.body;

  const gig = await Gig.findById(gigId).populate('seller');
  if (!gig || !gig.isActive) throw new AppError('Gig not found.', 404);

  if (gig.seller._id.toString() === req.user._id.toString()) {
    throw new AppError('You cannot order your own gig.', 400);
  }

  const pkg = gig.packages.find((p) => p.name === packageType) || gig.packages[0];
  if (!pkg) throw new AppError('Selected package not available.', 400);

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + pkg.deliveryTime);

  const order = await Order.create({
    gig: gig._id,
    client: req.user._id,
    freelancer: gig.seller._id,
    packageType: pkg.name,
    title: gig.title,
    description: pkg.description,
    requirements,
    price: pkg.price,
    deliveryTime: pkg.deliveryTime,
    revisions: pkg.revisions,
    dueDate,
    status: 'pending_payment',
  });

  const populated = await Order.findById(order._id)
    .populate('gig', 'title images')
    .populate('freelancer', 'name avatar')
    .populate('client', 'name avatar');

  await createNotification({
    recipient: gig.seller._id,
    sender: req.user._id,
    type: 'order',
    title: 'New order request',
    message: `${req.user.name} started an order for "${gig.title}".`,
    link: `/dashboard/orders/${order._id}`,
    io: req.app.get('io'),
  });

  res.status(201).json({ success: true, order: populated });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'freelancer'
      ? { freelancer: req.user._id }
      : { client: req.user._id };

  if (req.query.status) filter.status = req.query.status;

  const orders = await Order.find(filter)
    .populate('gig', 'title images price')
    .populate('client', 'name avatar email')
    .populate('freelancer', 'name avatar email')
    .sort({ createdAt: -1 });

  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('gig', 'title images packages')
    .populate('client', 'name avatar email')
    .populate('freelancer', 'name avatar email');

  if (!order) throw new AppError('Order not found.', 404);

  const isParty =
    order.client._id.toString() === req.user._id.toString() ||
    order.freelancer._id.toString() === req.user._id.toString() ||
    req.user.role === 'admin';

  if (!isParty) throw new AppError('Not authorized.', 403);

  res.json({ success: true, order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, message, files = [], cancelReason } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) throw new AppError('Order not found.', 404);

  const isClient = order.client.toString() === req.user._id.toString();
  const isFreelancer = order.freelancer.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isClient && !isFreelancer && !isAdmin) {
    throw new AppError('Not authorized.', 403);
  }

  const allowedTransitions = {
    freelancer: ['in_progress', 'delivered'],
    client: ['revision', 'completed', 'cancelled'],
    admin: ['in_progress', 'delivered', 'completed', 'cancelled', 'disputed'],
  };

  const roleKey = isAdmin ? 'admin' : isFreelancer ? 'freelancer' : 'client';
  if (!allowedTransitions[roleKey].includes(status)) {
    throw new AppError('Invalid status transition for your role.', 400);
  }

  if (status === 'delivered') {
    order.deliverables.push({ message: message || 'Delivery submitted', files });
  }

  if (status === 'cancelled') {
    order.cancelReason = cancelReason || '';
    order.cancelledAt = new Date();
  }

  if (status === 'completed') {
    order.completedAt = new Date();
    await Gig.findByIdAndUpdate(order.gig, { $inc: { sales: 1 } });
    await User.findByIdAndUpdate(order.freelancer, {
      $inc: { completedOrders: 1, totalEarnings: order.price },
    });
    await User.findByIdAndUpdate(order.client, { $inc: { completedOrders: 1 } });
  }

  if (status === 'in_progress' && order.status === 'paid') {
    order.status = 'in_progress';
  } else {
    order.status = status;
  }

  await order.save();

  const notifyUser = isFreelancer ? order.client : order.freelancer;
  await createNotification({
    recipient: notifyUser,
    sender: req.user._id,
    type: 'order',
    title: 'Order status updated',
    message: `Order ${order.orderNumber} is now ${status.replace('_', ' ')}.`,
    link: `/dashboard/orders/${order._id}`,
    io: req.app.get('io'),
  });

  const populated = await Order.findById(order._id)
    .populate('gig', 'title images')
    .populate('client', 'name avatar')
    .populate('freelancer', 'name avatar');

  res.json({ success: true, order: populated });
});
