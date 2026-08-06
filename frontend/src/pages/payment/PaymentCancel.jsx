import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, RefreshCw, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentService } from '../../services/paymentService';

export default function PaymentCancel() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    if (!orderId) return;
    setRetrying(true);
    try {
      const { data } = await paymentService.checkout(orderId);
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message || 'Could not restart checkout.');
      setRetrying(false);
    }
  };

  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-bg px-4 py-16 dark:bg-dark sm:px-6">
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-danger/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="card relative w-full max-w-md p-8 text-center"
      >
        <Link to="/" className="mb-6 inline-flex items-center justify-center gap-1 font-display text-lg font-extrabold text-text dark:text-white">
          Work<span className="text-primary">Hive</span>
        </Link>

        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-danger/10 text-danger">
          <XCircle className="h-11 w-11" />
        </div>

        <h1 className="font-display text-2xl font-bold text-text dark:text-white">Payment Cancelled</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Your payment was not completed and you have not been charged. You can try again whenever you're ready, or head back to
          your order.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          {orderId ? (
            <button type="button" onClick={handleRetry} disabled={retrying} className="btn-primary w-full gap-2">
              <RefreshCw className="h-4 w-4" />
              {retrying ? 'Redirecting…' : 'Try Payment Again'}
            </button>
          ) : (
            <Link to="/dashboard/orders" className="btn-primary w-full gap-2">
              View My Orders
            </Link>
          )}
          {orderId && (
            <Link to={`/dashboard/orders/${orderId}`} className="btn-outline w-full gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Order
            </Link>
          )}
          <Link to="/dashboard" className="mt-1 inline-flex items-center justify-center gap-1.5 text-sm font-medium text-muted transition hover:text-primary">
            <Home className="h-4 w-4" />
            Go to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
