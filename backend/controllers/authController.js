import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import sendEmail from '../utils/sendEmail.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new AppError('Email already registered.', 400);

  const user = await User.create({
    name,
    email,
    password,
    role: role === 'freelancer' ? 'freelancer' : 'client',
  });

  await sendEmail({
    to: email,
    subject: 'Welcome to WorkHive',
    html: `<h2>Welcome to WorkHive, ${name}!</h2><p>Connect. Hire. Grow. Your account is ready.</p>`,
    text: `Welcome to WorkHive, ${name}!`,
  });

  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      profileCompletion: user.profileCompletion,
      darkMode: user.darkMode,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) throw new AppError('Account is deactivated.', 403);

  user.isOnline = true;
  user.lastSeen = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id);

  res.json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      title: user.title,
      profileCompletion: user.profileCompletion,
      darkMode: user.darkMode,
      isVerified: user.isVerified,
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('savedGigs', 'title price images rating')
    .populate('savedFreelancers', 'name avatar title rating');

  res.json({ success: true, user });
});

export const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { isOnline: false, lastSeen: new Date() });
  res.json({ success: true, message: 'Logged out successfully.' });
});

export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password updated successfully.', token: generateToken(user._id) });
});
