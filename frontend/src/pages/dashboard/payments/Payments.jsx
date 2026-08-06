import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, CreditCard, Download, Eye, Receipt, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentService } from '../../../services/paymentService';
import { useAuth } from '../../../context/AuthContext';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import Modal from '../../../components/ui/Modal';
import { formatDate, formatPrice } from '../../../utils/format';
import cn from '../../../utils/cn';

const STATUS_STYLES = {
  pending: 'bg-accent/10 text-accent',
  succeeded: 'bg-success/10 text-success',
  failed: 'bg-danger/10 text-danger',
  refunded: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
};

export default function Payments() {
  const { user } = useAuth();
  const isFreelancer = user?.role === 'freelancer';

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchPayments = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await paymentService.history();
        if (active) setPayments(data.payments || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load payment history.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPayments();
    return () => {
      active = false;
    };
  }, []);

  const totals = useMemo(() => {
    const succeeded = payments.filter((p) => p.status === 'succeeded');
    return {
      total: succeeded.reduce((sum, p) => sum + (p.amount || 0), 0),
      count: payments.length,
    };
  }, [payments]);

  const openInvoice = async (payment) => {
    setInvoiceOpen(true);
    setInvoiceLoading(true);
    try {
      const { data } = await paymentService.invoice(payment._id);
      setInvoice(data.invoice);
    } catch (err) {
      toast.error(err.message || 'Failed to load invoice.');
      setInvoice(payment);
    } finally {
      setInvoiceLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-text dark:text-white">Payments</h1>
        <p className="mt-1 text-sm text-muted">
          {isFreelancer ? 'Track payments received from your clients.' : 'View your payment history and download invoices.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
            <Wallet className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs text-muted">{isFreelancer ? 'Total Received' : 'Total Spent'}</p>
            <p className="font-display text-xl font-bold text-text dark:text-white">{formatPrice(totals.total)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Receipt className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs text-muted">Total Transactions</p>
            <p className="font-display text-xl font-bold text-text dark:text-white">{totals.count}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner className="h-10 w-10" />
        </div>
      ) : error ? (
        <EmptyState icon={AlertTriangle} title="Something went wrong" description={error} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description={isFreelancer ? 'Payments from completed orders will show up here.' : 'Your payment history will appear here after your first order.'}
          action={
            !isFreelancer && (
              <Link to="/dashboard/browse-gigs" className="btn-primary">
                Browse Gigs
              </Link>
            )
          }
        />
      ) : (
        <div className="card overflow-hidden !p-0">
          <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_0.8fr] gap-4 border-b border-border bg-slate-50 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-muted dark:border-slate-800 dark:bg-slate-800/40 sm:grid">
            <span>Order</span>
            <span>{isFreelancer ? 'Client' : 'Freelancer'}</span>
            <span>Date</span>
            <span>Amount</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-border dark:divide-slate-800">
            {payments.map((payment, index) => {
              const counterpart = isFreelancer ? payment.payer : payment.payee;
              return (
                <motion.div
                  key={payment._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.2) }}
                  className="grid grid-cols-1 gap-2 px-6 py-4 transition hover:bg-slate-50 dark:hover:bg-slate-800/30 sm:grid-cols-[1.5fr_1fr_1fr_1fr_0.8fr] sm:items-center sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text dark:text-white">{payment.order?.title || payment.order?.orderNumber}</p>
                    <p className="text-xs text-muted">{payment.invoiceNumber}</p>
                  </div>
                  <p className="truncate text-sm text-muted">{counterpart?.name}</p>
                  <p className="text-sm text-muted">{formatDate(payment.createdAt)}</p>
                  <p className="font-display text-sm font-bold text-text dark:text-white">{formatPrice(payment.amount)}</p>
                  <div className="flex items-center justify-between gap-2 sm:justify-start">
                    <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize', STATUS_STYLES[payment.status])}>
                      {payment.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => openInvoice(payment)}
                      className="flex items-center gap-1.5 rounded-xl border border-border px-2.5 py-1.5 text-xs font-semibold text-text transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Invoice
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Invoice modal */}
      <Modal open={invoiceOpen} onClose={() => setInvoiceOpen(false)} title="Invoice" size="md">
        {invoiceLoading ? (
          <div className="flex justify-center py-10">
            <Spinner className="h-8 w-8" />
          </div>
        ) : invoice ? (
          <div className="space-y-5">
            <div className="flex items-start justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <div>
                <p className="text-xs text-muted">Invoice Number</p>
                <p className="font-display text-sm font-bold text-text dark:text-white">{invoice.invoiceNumber}</p>
              </div>
              <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize', STATUS_STYLES[invoice.status])}>
                {invoice.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-muted">Billed to</p>
                <p className="font-medium text-text dark:text-white">{invoice.payer?.name}</p>
                <p className="text-xs text-muted">{invoice.payer?.email}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Paid to</p>
                <p className="font-medium text-text dark:text-white">{invoice.payee?.name}</p>
                <p className="text-xs text-muted">{invoice.payee?.email}</p>
              </div>
            </div>

            <div className="rounded-xl border border-border p-4 dark:border-slate-800">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Order</span>
                <span className="font-medium text-text dark:text-white">
                  {invoice.order?.title || invoice.order?.orderNumber}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted">Date</span>
                <span className="font-medium text-text dark:text-white">{formatDate(invoice.createdAt)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4 dark:border-slate-800">
                <span className="font-display text-sm font-semibold text-text dark:text-white">Total</span>
                <span className="font-display text-lg font-bold text-text dark:text-white">{formatPrice(invoice.amount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="btn-outline w-full gap-2"
            >
              <Download className="h-4 w-4" />
              Download / Print Invoice
            </button>
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-muted">Could not load invoice details.</p>
        )}
      </Modal>
    </div>
  );
}
