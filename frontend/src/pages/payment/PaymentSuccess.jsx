import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, CheckCircle2, Home, MessageCircle, Receipt } from 'lucide-react';
import { paymentService } from '../../services/paymentService';
import { orderService } from '../../services/orderService';
import Spinner from '../../components/ui/Spinner';
import { formatPrice } from '../../utils/format';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const sessionId = searchParams.get('session_id');

  const [status, setStatus] = useState('loading');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const confirm = async () => {
      if (!orderId) {
        setStatus('error');
        setError('Missing order reference. If you were charged, please check your orders page.');
        return;
      }
      try {
        const { data } = await paymentService.confirm({ orderId, sessionId: sessionId || undefined });
        if (!active) return;
        setOrder(data.order);
        setStatus('success');
      } catch (err) {
        if (!active) return;
        try {
          const { data } = await orderService.getById(orderId);
          if (active && data.order?.paymentStatus === 'paid') {
            setOrder(data.order);
            setStatus('success');
            return;
          }
        } catch {
          // ignore, fall through to error state
        }
        if (active) {
          setError(err.message || 'We could not confirm your payment.');
          setStatus('error');
        }
      }
    };
    confirm();
    return () => {
      active = false;
    };
  }, [orderId, sessionId]);

  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-bg px-4 py-16 dark:bg-dark sm:px-6">
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-success/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="card relative w-full max-w-md p-8 text-center"
      >
        <Link to="/" className="mb-6 inline-flex items-center justify-center gap-1 font-display text-lg font-extrabold text-text dark:text-white">
          Work<span className="text-primary">Hive</span>
        </Link>

        {status === 'loading' && (
          <div className="py-6">
            <Spinner className="mx-auto h-10 w-10" />
            <p className="mt-4 text-sm text-muted">Confirming your payment…</p>
          </div>
        )}

        {status === 'success' && (
          <>
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.1 }}
              className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success"
            >
              <CheckCircle2 className="h-11 w-11" />
            </motion.div>
            <h1 className="font-display text-2xl font-bold text-text dark:text-white">Payment Successful!</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Your payment has been processed and the freelancer has been notified. You can track progress from your order page.
            </p>

            {order && (
              <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left dark:bg-slate-800">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Order</span>
                  <span className="font-semibold text-text dark:text-white">{order.orderNumber}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-muted">Amount Paid</span>
                  <span className="font-display text-lg font-bold text-text dark:text-white">{formatPrice(order.price)}</span>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3">
              <Link to={`/dashboard/orders/${orderId}`} className="btn-primary w-full gap-2">
                View Order
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/dashboard" className="btn-outline w-full gap-2">
                <Home className="h-4 w-4" />
                Go to Dashboard
              </Link>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-accent/10 text-accent">
              <AlertTriangle className="h-11 w-11" />
            </div>
            <h1 className="font-display text-2xl font-bold text-text dark:text-white">Couldn't Confirm Payment</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">{error}</p>
            <div className="mt-7 flex flex-col gap-3">
              {orderId && (
                <Link to={`/dashboard/orders/${orderId}`} className="btn-primary w-full gap-2">
                  <Receipt className="h-4 w-4" />
                  View Order Status
                </Link>
              )}
              <Link to="/dashboard/messages" className="btn-outline w-full gap-2">
                <MessageCircle className="h-4 w-4" />
                Contact Support
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
