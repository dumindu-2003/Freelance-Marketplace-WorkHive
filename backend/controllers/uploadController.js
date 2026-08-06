import fs from 'fs';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No file uploaded.', 400);

  if (isCloudinaryConfigured()) {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'workhive',
      transformation: [{ width: 1600, crop: 'limit', quality: 'auto' }],
    });
    fs.unlinkSync(req.file.path);
    return res.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    });
  }

  // Local fallback for development without Cloudinary credentials
  const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  res.json({ success: true, url, local: true });
});

export const uploadMultiple = asyncHandler(async (req, res) => {
  if (!req.files?.length) throw new AppError('No files uploaded.', 400);

  const urls = [];

  for (const file of req.files) {
    if (isCloudinaryConfigured()) {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'workhive',
        transformation: [{ width: 1600, crop: 'limit', quality: 'auto' }],
      });
      fs.unlinkSync(file.path);
      urls.push(result.secure_url);
    } else {
      urls.push(`${req.protocol}://${req.get('host')}/uploads/${file.filename}`);
    }
  }

  res.json({ success: true, urls });
});
