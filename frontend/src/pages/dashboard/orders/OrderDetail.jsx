import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Hourglass,
  MessageCircle,
  Package,
  RefreshCw,
  Rocket,
  ShieldAlert,
  Star,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService } from '../../../services/orderService';
import { paymentService } from '../../../services/paymentService';
import api from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import Modal from '../../../components/ui/Modal';
import { formatDate, formatPrice, formatRelative, formatStatus } from '../../../utils/format';
import cn from '../../../utils/cn';

const STATUS_STYLES = {
  pending_payment: 'bg-accent/10 text-accent',
  paid: 'bg-primary/10 text-primary',
  in_progress: 'bg-primary/10 text-primary',
  delivered: 'bg-secondary/10 text-secondary',
  revision: 'bg-accent/10 text-accent',
  completed: 'bg-success/10 text-success',
  cancelled: 'bg-danger/10 text-danger',
  disputed: 'bg-danger/10 text-danger',
};

const STEPS = [
  { key: 'pending_payment', label: 'Payment', icon: CreditCard },
  { key: 'paid', label: 'Confirmed', icon: Check },
  { key: 'in_progress', label: 'In Progress', icon: Hourglass },
  { key: 'delivered', label: 'Delivered', icon: Truck },
  { key: 'completed', label: 'Completed', icon: CheckCircle2 },
];

function StatusTimeline({ status }) {
  if (status === 'cancelled' || status === 'disputed') {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-danger/10 p-4 text-danger">
        <ShieldAlert className="h-5 w-5 shrink-0" />
        <p className="text-sm font-semibold">
          This order was {status === 'cancelled' ? 'cancelled' : 'marked as disputed'}.
        </p>
      </div>
    );
  }

  const effectiveStatus = status === 'revision' ? 'delivered' : status;
  const currentIndex = STEPS.findIndex((step) => step.key === effectiveStatus);

  return (
    <div className="flex items-center">
      {STEPS.map((step, index) => {
        const isComplete = index < currentIndex || (index === currentIndex && status !== 'revision');
        const isCurrent = index === currentIndex && status === 'revision';
        const isActive = index <= currentIndex;
        return (
          <div key={step.key} className={cn('flex items-center', index < STEPS.length - 1 && 'flex-1')}>
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition',
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-white text-muted dark:border-slate-700 dark:bg-slate-900'
                )}
              >
                {isComplete ? <Check className="h-4 w-4" /> : <step.icon className="h-4 w-4" />}
              </span>
              <span className={cn('whitespace-nowrap text-[11px] font-semibold', isActive ? 'text-text dark:text-white' : 'text-muted')}>
                {step.label}
              </span>
              {isCurrent && <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent">Revision</span>}
            </div>
            {index < STEPS.length - 1 && (
              <div className={cn('mx-1.5 mb-5 h-0.5 flex-1 rounded-full', index < currentIndex ? 'bg-primary' : 'bg-border dark:bg-slate-700')} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const [deliverModalOpen, setDeliverModalOpen] = useState(false);
  const [deliverMessage, setDeliverMessage] = useState('');
  const [deliverFiles, setDeliverFiles] = useState('');

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const fetchOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await orderService.getById(id);
      setOrder(data.order);
    } catch (err) {
      setError(err.message || 'Failed to load this order.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const isClient = order && user?._id === order.client?._id;
  const isFreelancer = order && user?._id === order.freelancer?._id;
  const isAdmin = user?.role === 'admin';
  const counterpart = order ? (isClient ? order.freelancer : order.client) : null;

  const updateStatus = async (payload, successMessage) => {
    setActionLoading(true);
    try {
      const { data } = await orderService.updateStatus(order._id, payload);
      setOrder(data.order);
      toast.success(successMessage);
      return true;
    } catch (err) {
      toast.error(err.message || 'Could not update this order.');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handlePayNow = async () => {
    setActionLoading(true);
    try {
      const { data } = await paymentService.checkout(order._id);
      toast.success(data.demo ? 'Redirecting to demo checkout…' : 'Redirecting to secure checkout…');
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message || 'Could not start checkout.');
      setActionLoading(false);
    }
  };

  const handleStartWorking = () => updateStatus({ status: 'in_progress' }, 'Order marked as in progress.');

  const handleDeliver = async () => {
    const files = deliverFiles
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);
    const ok = await updateStatus(
      { status: 'delivered', message: deliverMessage || 'Delivery submitted', files },
      'Delivery submitted to the client.'
    );
    if (ok) {
      setDeliverModalOpen(false);
      setDeliverMessage('');
      setDeliverFiles('');
    }
  };

  const handleRequestRevision = () => updateStatus({ status: 'revision' }, 'Revision requested.');

  const handleComplete = () => updateStatus({ status: 'completed' }, 'Order marked as completed. Thank you!');

  const handleCancel = async () => {
    const ok = await updateStatus({ status: 'cancelled', cancelReason }, 'Order cancelled.');
    if (ok) {
      setCancelModalOpen(false);
      setCancelReason('');
    }
  };

  const handleContact = async () => {
    if (!counterpart?._id) return;
    try {
      const { data } = await api.post('/chat', { participantId: counterpart._id, orderId: order._id });
      navigate(`/dashboard/messages?c=${data.conversation._id}`);
    } catch (err) {
      toast.error(err.message || 'Could not open a conversation.');
    }
  };

  const handleSubmitReview = async () => {
    setActionLoading(true);
    try {
      await api.post('/reviews', { orderId: order._id, rating: reviewRating, comment: reviewComment });
      toast.success('Thanks for your feedback!');
      setReviewSubmitted(true);
      setReviewModalOpen(false);
    } catch (err) {
      if (err.message?.toLowerCase().includes('already submitted')) {
        setReviewSubmitted(true);
        toast.error('You already reviewed this order.');
        setReviewModalOpen(false);
      } else {
        toast.error(err.message || 'Could not submit your review.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Order not found"
        description={error || 'This order may have been removed or you do not have access to it.'}
        action={
          <Link to="/dashboard/orders" className="btn-primary">
            Back to Orders
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/dashboard/orders" className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </Link>
          <h1 className="font-display text-2xl font-bold text-text dark:text-white">{order.title}</h1>
          <p className="mt-1 text-sm text-muted">
            Order {order.orderNumber} · Placed {formatDate(order.createdAt)}
          </p>
        </div>
        <span className={cn('rounded-full px-3 py-1.5 text-sm font-semibold capitalize', STATUS_STYLES[order.status])}>
          {formatStatus(order.status)}
        </span>
      </div>

      {/* Timeline */}
      <div className="card p-6">
        <StatusTimeline status={order.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Gig summary */}
          <div className="card flex flex-col gap-4 p-6 sm:flex-row">
            <img
              src={order.gig?.images?.[0]}
              alt=""
              className="h-24 w-full shrink-0 rounded-xl border border-border object-cover dark:border-slate-700 sm:w-32"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">{order.packageType} package</p>
              <h2 className="mt-1 font-display text-base font-semibold text-text dark:text-white">{order.title}</h2>
              {order.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{order.description}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {order.deliveryTime} day{order.deliveryTime === 1 ? '' : 's'} delivery
                </span>
                <span className="flex items-center gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5" />
                  {order.revisions} revision{order.revisions === 1 ? '' : 's'}
                </span>
                {order.dueDate && (
                  <span className="flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5" />
                    Due {formatDate(order.dueDate)}
                  </span>
                )}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-xs text-muted">Total price</p>
              <p className="font-display text-2xl font-bold text-text dark:text-white">{formatPrice(order.price)}</p>
            </div>
          </div>

          {/* Requirements */}
          {order.requirements && (
            <div className="card p-6">
              <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-text dark:text-white">
                <FileText className="h-4 w-4 text-primary" />
                Requirements
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{order.requirements}</p>
            </div>
          )}

          {/* Deliverables */}
          <div className="card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-sm font-semibold text-text dark:text-white">
              <Package className="h-4 w-4 text-primary" />
              Deliverables
            </h2>
            {!order.deliverables?.length ? (
              <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted dark:border-slate-700">
                No deliverables submitted yet.
              </p>
            ) : (
              <div className="space-y-4">
                {order.deliverables.map((deliverable, index) => (
                  <div key={index} className="rounded-xl border border-border p-4 dark:border-slate-800">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-muted">{formatRelative(deliverable.deliveredAt)}</span>
                    </div>
                    <p className="text-sm text-text dark:text-slate-200">{deliverable.message}</p>
                    {deliverable.files?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {deliverable.files.map((file, fileIndex) => (
                          <a
                            key={fileIndex}
                            href={file}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            File {fileIndex + 1}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Counterpart */}
          {counterpart && (
            <div className="card p-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                {isClient ? 'Freelancer' : 'Client'}
              </p>
              <div className="flex items-center gap-3">
                <img src={counterpart.avatar} alt="" className="h-12 w-12 rounded-full border border-border object-cover dark:border-slate-700" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-text dark:text-white">{counterpart.name}</p>
                  <p className="truncate text-xs text-muted">{counterpart.email}</p>
                </div>
              </div>
              <button type="button" onClick={handleContact} className="btn-outline mt-4 w-full gap-2 text-sm">
                <MessageCircle className="h-4 w-4" />
                Message {isClient ? 'Freelancer' : 'Client'}
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="card space-y-3 p-6">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Actions</p>

            {isClient && order.status === 'pending_payment' && (
              <button type="button" onClick={handlePayNow} disabled={actionLoading} className="btn-primary w-full gap-2">
                <CreditCard className="h-4 w-4" />
                Pay Now · {formatPrice(order.price)}
              </button>
            )}

            {isFreelancer && order.status === 'paid' && (
              <button type="button" onClick={handleStartWorking} disabled={actionLoading} className="btn-primary w-full gap-2">
                <Rocket className="h-4 w-4" />
                Start Working
              </button>
            )}

            {isFreelancer && (order.status === 'in_progress' || order.status === 'revision') && (
              <button type="button" onClick={() => setDeliverModalOpen(true)} disabled={actionLoading} className="btn-primary w-full gap-2">
                <Truck className="h-4 w-4" />
                Deliver Order
              </button>
            )}

            {isClient && order.status === 'delivered' && (
              <>
                <button type="button" onClick={handleComplete} disabled={actionLoading} className="btn-primary w-full gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Accept & Complete
                </button>
                <button type="button" onClick={handleRequestRevision} disabled={actionLoading} className="btn-outline w-full gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Request Revision
                </button>
              </>
            )}

            {isClient && order.status === 'completed' && !reviewSubmitted && (
              <button type="button" onClick={() => setReviewModalOpen(true)} className="btn-outline w-full gap-2">
                <Star className="h-4 w-4" />
                Leave a Review
              </button>
            )}

            {isClient && ['pending_payment', 'paid', 'in_progress'].includes(order.status) && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                disabled={actionLoading}
                className="btn w-full gap-2 border border-danger/30 bg-danger/5 text-danger hover:bg-danger/10"
              >
                <Ban className="h-4 w-4" />
                Cancel Order
              </button>
            )}

            {isAdmin && !['completed', 'cancelled'].includes(order.status) && (
              <div className="space-y-2 border-t border-border pt-3 dark:border-slate-800">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Admin Override</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => updateStatus({ status: 'in_progress' }, 'Status updated.')} className="btn-outline px-3 py-1.5 text-xs">
                    In Progress
                  </button>
                  <button type="button" onClick={() => updateStatus({ status: 'delivered' }, 'Status updated.')} className="btn-outline px-3 py-1.5 text-xs">
                    Delivered
                  </button>
                  <button type="button" onClick={() => updateStatus({ status: 'completed' }, 'Status updated.')} className="btn-outline px-3 py-1.5 text-xs">
                    Completed
                  </button>
                  <button type="button" onClick={() => updateStatus({ status: 'disputed' }, 'Marked as disputed.')} className="btn-outline px-3 py-1.5 text-xs text-danger">
                    Disputed
                  </button>
                </div>
              </div>
            )}

            {!['pending_payment', 'paid', 'in_progress', 'delivered'].includes(order.status) && !isAdmin && (order.status === 'completed' ? reviewSubmitted : true) && (
              <p className="pt-1 text-center text-xs text-muted">No further actions available for this order.</p>
            )}
          </div>
        </div>
      </div>

      {/* Deliver modal */}
      <Modal open={deliverModalOpen} onClose={() => !actionLoading && setDeliverModalOpen(false)} title="Deliver Order" size="md">
        <div className="space-y-4">
          <div>
            <label htmlFor="deliver-message" className="label">
              Message to client
            </label>
            <textarea
              id="deliver-message"
              rows={4}
              value={deliverMessage}
              onChange={(e) => setDeliverMessage(e.target.value)}
              placeholder="Describe what you're delivering…"
              className="input resize-none"
            />
          </div>
          <div>
            <label htmlFor="deliver-files" className="label">
              File URLs <span className="font-normal text-muted">(comma separated, optional)</span>
            </label>
            <input
              id="deliver-files"
              type="text"
              value={deliverFiles}
              onChange={(e) => setDeliverFiles(e.target.value)}
              placeholder="https://example.com/file1.pdf, https://example.com/file2.zip"
              className="input"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setDeliverModalOpen(false)} disabled={actionLoading} className="btn-ghost">
              Cancel
            </button>
            <button type="button" onClick={handleDeliver} disabled={actionLoading} className="btn-primary">
              {actionLoading ? 'Submitting…' : 'Submit Delivery'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Cancel modal */}
      <Modal open={cancelModalOpen} onClose={() => !actionLoading && setCancelModalOpen(false)} title="Cancel Order" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-muted">Please share why you'd like to cancel this order. This cannot be undone.</p>
          <textarea
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Reason for cancellation…"
            className="input resize-none"
          />
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setCancelModalOpen(false)} disabled={actionLoading} className="btn-ghost">
              Keep Order
            </button>
            <button type="button" onClick={handleCancel} disabled={actionLoading} className="btn bg-danger text-white hover:bg-red-600">
              {actionLoading ? 'Cancelling…' : 'Confirm Cancellation'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Review modal */}
      <Modal open={reviewModalOpen} onClose={() => !actionLoading && setReviewModalOpen(false)} title="Leave a Review" size="sm">
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm text-muted">How was your experience with {counterpart?.name}?</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button key={value} type="button" onClick={() => setReviewRating(value)} aria-label={`${value} stars`}>
                  <Star className={cn('h-8 w-8 transition', value <= reviewRating ? 'fill-accent text-accent' : 'fill-slate-200 text-slate-200')} />
                </button>
              ))}
            </div>
          </div>
          <textarea
            rows={4}
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="Share details about your experience…"
            className="input resize-none"
          />
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setReviewModalOpen(false)} disabled={actionLoading} className="btn-ghost">
              Cancel
            </button>
            <button type="button" onClick={handleSubmitReview} disabled={actionLoading || !reviewComment.trim()} className="btn-primary">
              {actionLoading ? 'Submitting…' : 'Submit Review'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
