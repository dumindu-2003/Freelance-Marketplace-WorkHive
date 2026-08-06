import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const experienceSchema = new mongoose.Schema(
  {
    title: String,
    company: String,
    location: String,
    from: Date,
    to: Date,
    current: { type: Boolean, default: false },
    description: String,
  },
  { _id: true }
);

const educationSchema = new mongoose.Schema(
  {
    school: String,
    degree: String,
    fieldOfStudy: String,
    from: Date,
    to: Date,
    description: String,
  },
  { _id: true }
);

const portfolioSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    image: String,
    link: String,
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ['client', 'freelancer', 'admin'],
      default: 'client',
    },
    avatar: {
      type: String,
      default: 'https://res.cloudinary.com/demo/image/upload/v1699999999/workhive/default-avatar.png',
    },
    coverImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1600&q=80',
    },
    title: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 2000 },
    skills: [{ type: String }],
    languages: [
      {
        name: String,
        level: { type: String, enum: ['Basic', 'Conversational', 'Fluent', 'Native'], default: 'Conversational' },
      },
    ],
    experience: [experienceSchema],
    education: [educationSchema],
    portfolio: [portfolioSchema],
    location: { type: String, default: '' },
    phone: { type: String, default: '' },
    website: { type: String, default: '' },
    hourlyRate: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: Date.now },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    completedOrders: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    responseTime: { type: String, default: 'within a few hours' },
    savedGigs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Gig' }],
    savedFreelancers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    profileCompletion: { type: Number, default: 20 },
    darkMode: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.calculateProfileCompletion = function calculateProfileCompletion() {
  let score = 20;
  if (this.avatar && !this.avatar.includes('default-avatar')) score += 10;
  if (this.title) score += 10;
  if (this.bio && this.bio.length > 40) score += 15;
  if (this.skills?.length) score += 10;
  if (this.location) score += 5;
  if (this.languages?.length) score += 5;
  if (this.experience?.length) score += 10;
  if (this.education?.length) score += 5;
  if (this.portfolio?.length) score += 10;
  this.profileCompletion = Math.min(score, 100);
  return this.profileCompletion;
};

userSchema.index({ name: 'text', title: 'text', skills: 'text', bio: 'text' });
userSchema.index({ role: 1, rating: -1 });

const User = mongoose.model('User', userSchema);
export default User;
