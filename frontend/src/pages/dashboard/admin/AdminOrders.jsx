import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Search, ShoppingBag } from 'lucide-react';
import { adminService } from '../../../services/adminService';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import { formatDate, formatPrice, formatStatus } from '../../../utils/format';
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

const TABS = ['all', 'pending_payment', 'paid', 'in_progress', 'delivered', 'revision', 'completed', 'cancelled', 'disputed'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await adminService.orders();
        if (active) setOrders(data.orders || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load orders.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    let list = orders;
    if (tab !== 'all') list = list.filter((o) => o.status === tab);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (o) =>
          o.orderNumber?.toLowerCase().includes(q) ||
          o.title?.toLowerCase().includes(q) ||
          o.client?.name?.toLowerCase().includes(q) ||
          o.freelancer?.name?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [orders, tab, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-text dark:text-white">Orders</h1>
          <p className="mt-1 text-sm text-muted">Monitor all orders placed across the platform.</p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders…"
            className="input !py-2.5 pl-10 text-sm"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={cn(
              'shrink-0 rounded-xl border px-3.5 py-2 text-sm font-semibold capitalize transition',
              tab === value
                ? 'border-primary bg-primary text-white shadow-sm shadow-primary/25'
                : 'border-border bg-white text-muted hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900'
            )}
          >
            {value === 'all' ? 'All' : formatStatus(value)}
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
        <EmptyState icon={ShoppingBag} title="No orders found" description="No orders match this filter." />
      ) : (
        <div className="card overflow-hidden !p-0">
          <div className="hidden grid-cols-[1.4fr_1fr_1fr_0.8fr_1fr_0.8fr] gap-4 border-b border-border bg-slate-50 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-muted dark:border-slate-800 dark:bg-slate-800/40 sm:grid">
            <span>Order</span>
            <span>Client</span>
            <span>Freelancer</span>
            <span>Price</span>
            <span>Date</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-border dark:divide-slate-800">
            {filtered.map((order) => (
              <Link
                key={order._id}
                to={`/dashboard/orders/${order._id}`}
                className="grid grid-cols-1 gap-2 px-6 py-4 transition hover:bg-slate-50 dark:hover:bg-slate-800/30 sm:grid-cols-[1.4fr_1fr_1fr_0.8fr_1fr_0.8fr] sm:items-center sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-text dark:text-white">{order.title}</p>
                  <p className="text-xs text-muted">{order.orderNumber}</p>
                </div>
                <p className="truncate text-sm text-muted">{order.client?.name}</p>
                <p className="truncate text-sm text-muted">{order.freelancer?.name}</p>
                <p className="font-display text-sm font-bold text-text dark:text-white">{formatPrice(order.price)}</p>
                <p className="text-sm text-muted">{formatDate(order.createdAt)}</p>
                <span className={cn('w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold', STATUS_STYLES[order.status])}>
                  {formatStatus(order.status)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
