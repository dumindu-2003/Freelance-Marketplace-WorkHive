import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    payer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    payee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'usd' },
    status: {
      type: String,
      enum: ['pending', 'succeeded', 'failed', 'refunded'],
      default: 'pending',
    },
    stripeSessionId: { type: String, default: '' },
    stripePaymentIntentId: { type: String, default: '' },
    invoiceNumber: { type: String, unique: true },
    receiptUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

paymentSchema.pre('save', function generateInvoice(next) {
  if (!this.invoiceNumber) {
    const stamp = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.invoiceNumber = `INV-${stamp}-${rand}`;
  }
  next();
});

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
