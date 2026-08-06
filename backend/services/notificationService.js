import Notification from '../models/Notification.js';

export const createNotification = async ({
  recipient,
  sender,
  type,
  title,
  message,
  link = '',
  meta = {},
  io,
}) => {
  const notification = await Notification.create({
    recipient,
    sender,
    type,
    title,
    message,
    link,
    meta,
  });

  if (io) {
    io.to(`user_${recipient}`).emit('notification', notification);
  }

  return notification;
};

export const markAsRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true },
    { new: true }
  );
};

export const markAllAsRead = async (userId) => {
  await Notification.updateMany({ recipient: userId, isRead: false }, { isRead: true });
};
