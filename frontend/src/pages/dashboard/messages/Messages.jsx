import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  ImagePlus,
  MessageSquareOff,
  Search,
  Send,
  Smile,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { chatService } from '../../../services/chatService';
import { useAuth } from '../../../context/AuthContext';
import { useSocket } from '../../../context/SocketContext';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import { formatRelative } from '../../../utils/format';
import cn from '../../../utils/cn';

const EMOJIS = ['😀', '😂', '😍', '👍', '🙏', '🎉', '🔥', '😢', '👏', '💯'];

function formatMessageTime(date) {
  if (!date) return '';
  return new Date(date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export default function Messages() {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = searchParams.get('c') || '';

  const [conversations, setConversations] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [conversationSearch, setConversationSearch] = useState('');

  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showImageInput, setShowImageInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [typingUser, setTypingUser] = useState(null);
  const [showMobileChat, setShowMobileChat] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const fetchConversations = useCallback(async () => {
    setLoadingConversations(true);
    try {
      const { data } = await chatService.getConversations();
      setConversations(data.conversations || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load conversations.');
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return undefined;
    }
    let active = true;
    setLoadingMessages(true);
    chatService
      .getMessages(activeId)
      .then(({ data }) => {
        if (!active) return;
        setMessages(data.messages || []);
        setConversations((prev) =>
          prev.map((c) => (c._id === activeId ? { ...c, unreadCount: { ...c.unreadCount, [user._id]: 0 } } : c))
        );
      })
      .catch((err) => toast.error(err.message || 'Failed to load messages.'))
      .finally(() => {
        if (active) setLoadingMessages(false);
      });

    socket?.emit('join_conversation', activeId);
    setShowMobileChat(true);

    return () => {
      active = false;
    };
  }, [activeId, socket, user?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  useEffect(() => {
    if (!socket) return undefined;

    const onNewMessage = (message) => {
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c._id === message.conversation);
        if (idx === -1) {
          fetchConversations();
          return prev;
        }
        const updated = { ...prev[idx] };
        updated.lastMessage = message.content || '📷 Image';
        updated.lastMessageAt = message.createdAt;
        if (message.conversation !== activeId && message.sender._id !== user._id) {
          updated.unreadCount = { ...updated.unreadCount, [user._id]: (updated.unreadCount?.[user._id] || 0) + 1 };
        }
        const next = [...prev];
        next.splice(idx, 1);
        return [updated, ...next];
      });

      if (message.conversation === activeId) {
        setMessages((prev) => (prev.some((m) => m._id === message._id) ? prev : [...prev, message]));
        if (message.sender._id !== user._id) {
          socket.emit('message_seen', { conversationId: activeId, messageId: message._id });
        }
      }
    };

    const onTyping = ({ conversationId, userId, name, isTyping }) => {
      if (conversationId !== activeId || userId === user._id) return;
      setTypingUser(isTyping ? { userId, name } : null);
    };

    const onMessageSeen = ({ conversationId, userId }) => {
      if (conversationId !== activeId) return;
      setMessages((prev) =>
        prev.map((m) => (m.sender._id === user._id && !m.seenBy?.includes(userId) ? { ...m, seenBy: [...(m.seenBy || []), userId] } : m))
      );
    };

    socket.on('new_message', onNewMessage);
    socket.on('typing', onTyping);
    socket.on('message_seen', onMessageSeen);

    return () => {
      socket.off('new_message', onNewMessage);
      socket.off('typing', onTyping);
      socket.off('message_seen', onMessageSeen);
    };
  }, [socket, activeId, user?._id, fetchConversations]);

  const activeConversation = useMemo(() => conversations.find((c) => c._id === activeId), [conversations, activeId]);
  const otherParticipant = useMemo(
    () => activeConversation?.participants?.find((p) => p._id !== user._id),
    [activeConversation, user?._id]
  );

  const filteredConversations = useMemo(() => {
    if (!conversationSearch.trim()) return conversations;
    const q = conversationSearch.trim().toLowerCase();
    return conversations.filter((c) => {
      const other = c.participants?.find((p) => p._id !== user._id);
      return other?.name?.toLowerCase().includes(q);
    });
  }, [conversations, conversationSearch, user?._id]);

  const selectConversation = (id) => {
    setSearchParams({ c: id });
    setShowEmoji(false);
    setShowImageInput(false);
  };

  const handleBackToList = () => {
    setShowMobileChat(false);
  };

  const emitTyping = (isTyping) => {
    if (!socket || !activeId) return;
    socket.emit('typing', { conversationId: activeId, isTyping });
  };

  const handleInputChange = (e) => {
    setMessageInput(e.target.value);
    emitTyping(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => emitTyping(false), 1500);
  };

  const handleSend = async (payload) => {
    if (!activeId || sending) return;
    if (!payload.content && !payload.image) return;
    setSending(true);
    emitTyping(false);
    try {
      const { data } = await chatService.sendMessage(activeId, payload);
      setMessages((prev) => (prev.some((m) => m._id === data.message._id) ? prev : [...prev, data.message]));
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c._id === activeId);
        if (idx === -1) return prev;
        const updated = { ...prev[idx], lastMessage: payload.content || '📷 Image', lastMessageAt: data.message.createdAt };
        const next = [...prev];
        next.splice(idx, 1);
        return [updated, ...next];
      });
    } catch (err) {
      toast.error(err.message || 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  const handleSendText = (e) => {
    e.preventDefault();
    const content = messageInput.trim();
    if (!content) return;
    setMessageInput('');
    handleSend({ content });
  };

  const handleSendImage = () => {
    const url = imageUrl.trim();
    if (!url) return;
    try {
      // eslint-disable-next-line no-new
      new URL(url);
    } catch {
      toast.error('Please enter a valid image URL.');
      return;
    }
    handleSend({ image: url });
    setImageUrl('');
    setShowImageInput(false);
  };

  const addEmoji = (emoji) => {
    setMessageInput((prev) => prev + emoji);
  };

  const isOtherOnline = otherParticipant && (onlineUsers.has(otherParticipant._id) || otherParticipant.isOnline);

  return (
    <div className="card flex h-[calc(100vh-8.5rem)] overflow-hidden !p-0">
      {/* Conversation list */}
      <div
        className={cn(
          'flex w-full shrink-0 flex-col border-r border-border dark:border-slate-800 sm:w-80',
          showMobileChat && 'hidden sm:flex'
        )}
      >
        <div className="border-b border-border p-4 dark:border-slate-800">
          <h1 className="mb-3 font-display text-lg font-bold text-text dark:text-white">Messages</h1>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={conversationSearch}
              onChange={(e) => setConversationSearch(e.target.value)}
              placeholder="Search conversations…"
              aria-label="Search conversations"
              className="input !py-2 pl-9 text-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingConversations ? (
            <div className="flex justify-center py-10">
              <Spinner className="h-8 w-8" />
            </div>
          ) : filteredConversations.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted">No conversations yet.</p>
          ) : (
            filteredConversations.map((conversation) => {
              const other = conversation.participants?.find((p) => p._id !== user._id);
              const unread = conversation.unreadCount?.[user._id] || 0;
              const online = other && (onlineUsers.has(other._id) || other.isOnline);
              return (
                <button
                  key={conversation._id}
                  type="button"
                  onClick={() => selectConversation(conversation._id)}
                  className={cn(
                    'flex w-full items-center gap-3 border-b border-border/60 px-4 py-3.5 text-left transition hover:bg-slate-50 dark:border-slate-800/60 dark:hover:bg-slate-800/50',
                    activeId === conversation._id && 'bg-primary/5'
                  )}
                >
                  <div className="relative shrink-0">
                    <img src={other?.avatar} alt="" className="h-11 w-11 rounded-full border border-border object-cover dark:border-slate-700" />
                    {online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-success dark:border-slate-900" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-text dark:text-white">{other?.name}</p>
                      <span className="shrink-0 text-[11px] text-muted">{formatRelative(conversation.lastMessageAt)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-muted">{conversation.lastMessage || 'Start the conversation'}</p>
                      {unread > 0 && (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat panel */}
      <div className={cn('flex flex-1 flex-col', !showMobileChat && 'hidden sm:flex')}>
        {!activeId ? (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState
              icon={MessageSquareOff}
              title="Select a conversation"
              description="Choose a conversation from the list to start chatting."
            />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-border px-5 py-3.5 dark:border-slate-800">
              <button
                type="button"
                onClick={handleBackToList}
                className="rounded-xl p-1.5 text-muted hover:bg-slate-100 dark:hover:bg-slate-800 sm:hidden"
                aria-label="Back to conversations"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="relative shrink-0">
                <img src={otherParticipant?.avatar} alt="" className="h-10 w-10 rounded-full border border-border object-cover dark:border-slate-700" />
                {isOtherOnline && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-success dark:border-slate-900" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-text dark:text-white">{otherParticipant?.name}</p>
                <p className="text-xs text-muted">{isOtherOnline ? 'Online' : 'Offline'}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-50/50 px-5 py-4 dark:bg-slate-950/20">
              {loadingMessages ? (
                <div className="flex h-full items-center justify-center">
                  <Spinner className="h-8 w-8" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-muted">
                  Say hello and start the conversation 👋
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((message) => {
                    const isMine = message.sender._id === user._id;
                    const seen = isMine && message.seenBy?.some((id) => id !== user._id);
                    return (
                      <div key={message._id} className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
                        <div className={cn('max-w-[75%] sm:max-w-[60%]', isMine ? 'items-end' : 'items-start')}>
                          {message.image ? (
                            <img src={message.image} alt="Shared" className="max-h-72 rounded-2xl border border-border object-cover dark:border-slate-700" />
                          ) : (
                            <div
                              className={cn(
                                'rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm',
                                isMine
                                  ? 'rounded-br-sm bg-primary text-white'
                                  : 'rounded-bl-sm bg-white text-text dark:bg-slate-800 dark:text-slate-100'
                              )}
                            >
                              {message.content}
                            </div>
                          )}
                          <div className={cn('mt-1 flex items-center gap-1 text-[10px] text-muted', isMine ? 'justify-end' : 'justify-start')}>
                            {formatMessageTime(message.createdAt)}
                            {isMine && (seen ? <CheckCheck className="h-3.5 w-3.5 text-primary" /> : <Check className="h-3.5 w-3.5" />)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <AnimatePresence>
                    {typingUser && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex justify-start"
                      >
                        <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm dark:bg-slate-800">
                          {[0, 1, 2].map((dot) => (
                            <span
                              key={dot}
                              className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted"
                              style={{ animationDelay: `${dot * 0.12}s` }}
                            />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            <div className="border-t border-border p-4 dark:border-slate-800">
              <AnimatePresence>
                {showEmoji && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-3 flex flex-wrap gap-1.5 overflow-hidden"
                  >
                    {EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => addEmoji(emoji)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-lg transition hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {emoji}
                      </button>
                    ))}
                  </motion.div>
                )}
                {showImageInput && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-3 flex items-center gap-2 overflow-hidden"
                  >
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSendImage();
                        }
                      }}
                      placeholder="Paste an image URL…"
                      className="input !py-2 text-sm"
                    />
                    <button type="button" onClick={handleSendImage} className="btn-primary shrink-0 px-3.5 py-2 text-sm">
                      Send
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowImageInput(false)}
                      className="shrink-0 rounded-xl p-2 text-muted hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="Cancel image"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSendText} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEmoji((prev) => !prev);
                    setShowImageInput(false);
                  }}
                  className={cn('shrink-0 rounded-xl p-2.5 text-muted transition hover:bg-slate-100 dark:hover:bg-slate-800', showEmoji && 'bg-slate-100 text-primary dark:bg-slate-800')}
                  aria-label="Emoji picker"
                >
                  <Smile className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowImageInput((prev) => !prev);
                    setShowEmoji(false);
                  }}
                  className={cn('shrink-0 rounded-xl p-2.5 text-muted transition hover:bg-slate-100 dark:hover:bg-slate-800', showImageInput && 'bg-slate-100 text-primary dark:bg-slate-800')}
                  aria-label="Send image"
                >
                  <ImagePlus className="h-5 w-5" />
                </button>
                <input
                  type="text"
                  value={messageInput}
                  onChange={handleInputChange}
                  placeholder="Type a message…"
                  aria-label="Type a message"
                  className="input flex-1 !py-2.5"
                />
                <button
                  type="submit"
                  disabled={!messageInput.trim() || sending}
                  className="btn-primary shrink-0 !rounded-full !p-3"
                  aria-label="Send message"
                >
                  <Send className="h-4.5 w-4.5" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
