import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, enum: ['basic', 'standard', 'premium'], required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 5 },
    deliveryTime: { type: Number, required: true, min: 1 },
    revisions: { type: Number, default: 1 },
    features: [{ type: String }],
  },
  { _id: false }
);

const gigSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, maxlength: 5000 },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    subcategory: { type: String, default: '' },
    tags: [{ type: String }],
    images: {
      type: [String],
      validate: [(v) => v.length >= 1, 'At least one image is required'],
    },
    packages: {
      type: [packageSchema],
      validate: [(v) => v.length >= 1, 'At least one package is required'],
    },
    price: { type: Number, required: true, min: 5 },
    deliveryTime: { type: Number, required: true, min: 1 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    sales: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    favorites: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'rejected', 'paused'],
      default: 'approved',
    },
    faq: [
      {
        question: String,
        answer: String,
      },
    ],
  },
  { timestamps: true }
);

gigSchema.index({ title: 'text', description: 'text', tags: 'text' });
gigSchema.index({ category: 1, price: 1, rating: -1 });
gigSchema.index({ seller: 1, isActive: 1 });

const Gig = mongoose.model('Gig', gigSchema);
export default Gig;
