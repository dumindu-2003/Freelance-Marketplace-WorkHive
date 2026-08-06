import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    gig: { type: mongoose.Schema.Types.ObjectId, ref: 'Gig', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    packageType: {
      type: String,
      enum: ['basic', 'standard', 'premium'],
      default: 'basic',
    },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    requirements: { type: String, default: '' },
    price: { type: Number, required: true },
    deliveryTime: { type: Number, required: true },
    revisions: { type: Number, default: 1 },
    status: {
      type: String,
      enum: [
        'pending_payment',
        'paid',
        'in_progress',
        'delivered',
        'revision',
        'completed',
        'cancelled',
        'disputed',
      ],
      default: 'pending_payment',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded'],
      default: 'unpaid',
    },
    stripeSessionId: { type: String, default: '' },
    stripePaymentIntentId: { type: String, default: '' },
    deliverables: [
      {
        message: String,
        files: [String],
        deliveredAt: { type: Date, default: Date.now },
      },
    ],
    dueDate: { type: Date },
    completedAt: { type: Date },
    cancelledAt: { type: Date },
    cancelReason: { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.pre('save', function generateOrderNumber(next) {
  if (!this.orderNumber) {
    const stamp = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.orderNumber = `WH-${stamp}-${rand}`;
  }
  next();
});

orderSchema.index({ client: 1, createdAt: -1 });
orderSchema.index({ freelancer: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;
