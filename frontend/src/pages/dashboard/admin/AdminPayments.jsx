import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CreditCard, DollarSign, Search } from 'lucide-react';
import { adminService } from '../../../services/adminService';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import { formatDate, formatPrice } from '../../../utils/format';
import cn from '../../../utils/cn';

const STATUS_STYLES = {
  pending: 'bg-accent/10 text-accent',
  succeeded: 'bg-success/10 text-success',
  failed: 'bg-danger/10 text-danger',
  refunded: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
};

const STATUS_TABS = ['all', 'pending', 'succeeded', 'failed', 'refunded'];

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const fetchPayments = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await adminService.payments();
        if (active) setPayments(data.payments || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load payments.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPayments();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    let list = payments;
    if (tab !== 'all') list = list.filter((p) => p.status === tab);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.invoiceNumber?.toLowerCase().includes(q) ||
          p.order?.orderNumber?.toLowerCase().includes(q) ||
          p.payer?.name?.toLowerCase().includes(q) ||
          p.payee?.name?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [payments, tab, search]);

  const totalRevenue = useMemo(
    () => payments.filter((p) => p.status === 'succeeded').reduce((sum, p) => sum + (p.amount || 0), 0),
    [payments]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-text dark:text-white">Payments</h1>
          <p className="mt-1 text-sm text-muted">Monitor all transactions processed on WorkHive.</p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search payments…"
            className="input !py-2.5 pl-10 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-success/10 text-success">
            <DollarSign className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs text-muted">Total Revenue</p>
            <p className="font-display text-xl font-bold text-text dark:text-white">{formatPrice(totalRevenue)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CreditCard className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs text-muted">Total Transactions</p>
            <p className="font-display text-xl font-bold text-text dark:text-white">{payments.length}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={cn(
              'shrink-0 rounded-xl border px-4 py-2 text-sm font-semibold capitalize transition',
              tab === value
                ? 'border-primary bg-primary text-white shadow-sm shadow-primary/25'
                : 'border-border bg-white text-muted hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900'
            )}
          >
            {value}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner className="h-10 w-10" />
        </div>
      ) : error ? (
        <EmptyState icon={AlertTriangle} title="Something went wrong" description={error} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={CreditCard} title="No payments found" description="No transactions match this filter." />
      ) : (
        <div className="card overflow-hidden !p-0">
          <div className="hidden grid-cols-[1fr_1fr_1fr_1fr_1fr_0.8fr] gap-4 border-b border-border bg-slate-50 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-muted dark:border-slate-800 dark:bg-slate-800/40 sm:grid">
            <span>Invoice</span>
            <span>Order</span>
            <span>Payer</span>
            <span>Payee</span>
            <span>Amount</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-border dark:divide-slate-800">
            {filtered.map((payment) => (
              <div
                key={payment._id}
                className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-[1fr_1fr_1fr_1fr_1fr_0.8fr] sm:items-center sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-text dark:text-white">{payment.invoiceNumber}</p>
                  <p className="text-xs text-muted">{formatDate(payment.createdAt)}</p>
                </div>
                <p className="truncate text-sm text-muted">{payment.order?.orderNumber || payment.order?.title}</p>
                <p className="truncate text-sm text-muted">{payment.payer?.name}</p>
                <p className="truncate text-sm text-muted">{payment.payee?.name}</p>
                <p className="font-display text-sm font-bold text-text dark:text-white">{formatPrice(payment.amount)}</p>
                <span className={cn('w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize', STATUS_STYLES[payment.status])}>
                  {payment.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
