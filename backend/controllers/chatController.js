import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { createNotification } from '../services/notificationService.js';

export const getOrCreateConversation = asyncHandler(async (req, res) => {
  const { participantId, orderId } = req.body;

  if (!participantId) throw new AppError('Participant is required.', 400);
  if (participantId === req.user._id.toString()) {
    throw new AppError('Cannot create conversation with yourself.', 400);
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, participantId] },
  }).populate('participants', 'name avatar isOnline lastSeen role');

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, participantId],
      order: orderId || undefined,
      unreadCount: {
        [req.user._id.toString()]: 0,
        [participantId]: 0,
      },
    });
    conversation = await conversation.populate('participants', 'name avatar isOnline lastSeen role');
  }

  res.json({ success: true, conversation });
});

export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate('participants', 'name avatar isOnline lastSeen role')
    .populate('order', 'orderNumber title status')
    .sort({ lastMessageAt: -1 });

  res.json({ success: true, conversations });
});

export const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) throw new AppError('Conversation not found.', 404);

  if (!conversation.participants.some((p) => p.toString() === req.user._id.toString())) {
    throw new AppError('Not authorized.', 403);
  }

  const messages = await Message.find({ conversation: conversation._id })
    .populate('sender', 'name avatar')
    .sort({ createdAt: 1 });

  await Message.updateMany(
    { conversation: conversation._id, sender: { $ne: req.user._id } },
    { $addToSet: { seenBy: req.user._id } }
  );

  conversation.unreadCount.set(req.user._id.toString(), 0);
  await conversation.save();

  res.json({ success: true, messages });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { content, image } = req.body;
  const conversation = await Conversation.findById(req.params.id);

  if (!conversation) throw new AppError('Conversation not found.', 404);
  if (!conversation.participants.some((p) => p.toString() === req.user._id.toString())) {
    throw new AppError('Not authorized.', 403);
  }

  if (!content && !image) throw new AppError('Message content is required.', 400);

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    content: content || '',
    image: image || '',
    type: image ? 'image' : 'text',
    seenBy: [req.user._id],
  });

  conversation.lastMessage = content || '📷 Image';
  conversation.lastMessageAt = new Date();

  conversation.participants.forEach((participantId) => {
    const key = participantId.toString();
    if (key !== req.user._id.toString()) {
      const current = conversation.unreadCount.get(key) || 0;
      conversation.unreadCount.set(key, current + 1);
    }
  });

  await conversation.save();

  const populated = await Message.findById(message._id).populate('sender', 'name avatar');

  const io = req.app.get('io');
  if (io) {
    io.to(`conversation_${conversation._id}`).emit('new_message', populated);
  }

  const recipient = conversation.participants.find(
    (p) => p.toString() !== req.user._id.toString()
  );

  await createNotification({
    recipient,
    sender: req.user._id,
    type: 'message',
    title: 'New message',
    message: content ? content.slice(0, 80) : 'Sent an image',
    link: `/dashboard/messages?c=${conversation._id}`,
    io,
  });

  res.status(201).json({ success: true, message: populated });
});
