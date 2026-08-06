import Stripe from 'stripe';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { createNotification } from '../services/notificationService.js';

const getStripe = () => {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.includes('placeholder')) return null;
  return new Stripe(key);
};

export const createCheckoutSession = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId)
    .populate('gig', 'title images')
    .populate('freelancer', 'name');

  if (!order) throw new AppError('Order not found.', 404);
  if (order.client.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized.', 403);
  }
  if (order.paymentStatus === 'paid') {
    throw new AppError('Order already paid.', 400);
  }

  const stripe = getStripe();
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  // Demo checkout when Stripe is not configured
  if (!stripe) {
    order.status = 'paid';
    order.paymentStatus = 'paid';
    order.stripeSessionId = `demo_${order._id}`;
    await order.save();

    await Payment.create({
      order: order._id,
      payer: order.client,
      payee: order.freelancer,
      amount: order.price,
      status: 'succeeded',
      stripeSessionId: order.stripeSessionId,
    });

    await createNotification({
      recipient: order.freelancer,
      sender: req.user._id,
      type: 'payment',
      title: 'Payment received',
      message: `Payment of $${order.price} received for order ${order.orderNumber}.`,
      link: `/dashboard/orders/${order._id}`,
      io: req.app.get('io'),
    });

    return res.json({
      success: true,
      demo: true,
      message: 'Demo payment completed (Stripe not configured).',
      url: `${clientUrl}/payment/success?orderId=${order._id}&demo=true`,
    });
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    customer_email: req.user.email,
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: order.title,
            description: `${order.packageType} package from ${order.freelancer.name}`,
            images: order.gig.images?.slice(0, 1) || [],
          },
          unit_amount: Math.round(order.price * 100),
        },
        quantity: 1,
      },
    ],
    metadata: { orderId: order._id.toString() },
    success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}&orderId=${order._id}`,
    cancel_url: `${clientUrl}/payment/cancel?orderId=${order._id}`,
  });

  order.stripeSessionId = session.id;
  await order.save();

  await Payment.create({
    order: order._id,
    payer: order.client,
    payee: order.freelancer,
    amount: order.price,
    status: 'pending',
    stripeSessionId: session.id,
  });

  res.json({ success: true, url: session.url, sessionId: session.id });
});

export const confirmPayment = asyncHandler(async (req, res) => {
  const { sessionId, orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found.', 404);

  const stripe = getStripe();

  if (stripe && sessionId && !sessionId.startsWith('demo_')) {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      throw new AppError('Payment not completed.', 400);
    }
    order.stripePaymentIntentId = session.payment_intent;
  }

  order.status = 'paid';
  order.paymentStatus = 'paid';
  await order.save();

  await Payment.findOneAndUpdate(
    { order: order._id },
    {
      status: 'succeeded',
      stripePaymentIntentId: order.stripePaymentIntentId,
    }
  );

  await createNotification({
    recipient: order.freelancer,
    sender: order.client,
    type: 'payment',
    title: 'Payment confirmed',
    message: `Order ${order.orderNumber} has been paid. You can start working.`,
    link: `/dashboard/orders/${order._id}`,
    io: req.app.get('io'),
  });

  res.json({ success: true, order });
});

export const getPaymentHistory = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'freelancer'
      ? { payee: req.user._id }
      : { payer: req.user._id };

  const payments = await Payment.find(filter)
    .populate({
      path: 'order',
      select: 'orderNumber title status price',
    })
    .populate('payer', 'name email')
    .populate('payee', 'name email')
    .sort({ createdAt: -1 });

  res.json({ success: true, payments });
});

export const getInvoice = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id)
    .populate('order')
    .populate('payer', 'name email')
    .populate('payee', 'name email');

  if (!payment) throw new AppError('Invoice not found.', 404);

  const isParty =
    payment.payer._id.toString() === req.user._id.toString() ||
    payment.payee._id.toString() === req.user._id.toString() ||
    req.user.role === 'admin';

  if (!isParty) throw new AppError('Not authorized.', 403);

  res.json({ success: true, invoice: payment });
});
