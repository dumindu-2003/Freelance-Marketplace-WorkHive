import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Clock, Search, ShoppingBag } from 'lucide-react';
import { orderService } from '../../../services/orderService';
import { useAuth } from '../../../context/AuthContext';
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

const TABS = [
  { value: '', label: 'All' },
  { value: 'pending_payment', label: 'Pending Payment' },
  { value: 'paid', label: 'Paid' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'revision', label: 'Revision' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function Orders() {
  const { user } = useAuth();
  const isFreelancer = user?.role === 'freelancer';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await orderService.getMine(activeTab ? { status: activeTab } : undefined);
        if (active) setOrders(data.orders || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load your orders.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchOrders();
    return () => {
      active = false;
    };
  }, [activeTab]);

  const filteredOrders = useMemo(() => {
    if (!search.trim()) return orders;
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const counterpart = isFreelancer ? order.client : order.freelancer;
      return (
        order.title?.toLowerCase().includes(q) ||
        order.orderNumber?.toLowerCase().includes(q) ||
        counterpart?.name?.toLowerCase().includes(q)
      );
    });
  }, [orders, search, isFreelancer]);

  const counts = useMemo(() => {
    const map = {};
    orders.forEach((order) => {
      map[order.status] = (map[order.status] || 0) + 1;
    });
    return map;
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-text dark:text-white">Orders</h1>
          <p className="mt-1 text-sm text-muted">
            {isFreelancer ? 'Track and fulfill orders from your clients.' : 'Track the orders you have placed with freelancers.'}
          </p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders…"
            aria-label="Search orders"
            className="input !py-2.5 pl-10 text-sm"
          />
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.value || 'all'}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition',
              activeTab === tab.value
                ? 'border-primary bg-primary text-white shadow-sm shadow-primary/25'
                : 'border-border bg-white text-muted hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900'
            )}
          >
            {tab.label}
            {tab.value && counts[tab.value] > 0 && (
              <span
                className={cn(
                  'flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold',
                  activeTab === tab.value ? 'bg-white/25 text-white' : 'bg-slate-100 text-muted dark:bg-slate-800'
                )}
              >
                {counts[tab.value]}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner className="h-10 w-10" />
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Something went wrong"
          description={error}
          action={
            <button type="button" onClick={() => setActiveTab((prev) => prev)} className="btn-primary">
              Try again
            </button>
          }
        />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders found"
          description={
            isFreelancer
              ? 'Orders from clients will appear here once they place one.'
              : 'You have not placed any orders matching this filter yet.'
          }
          action={
            !isFreelancer && (
              <Link to="/dashboard/browse-gigs" className="btn-primary">
                Browse Gigs
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredOrders.map((order, index) => {
            const counterpart = isFreelancer ? order.client : order.freelancer;
            return (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.3) }}
              >
                <Link
                  to={`/dashboard/orders/${order._id}`}
                  className="card group flex h-full flex-col gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={order.gig?.images?.[0]}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover dark:border-slate-700"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold leading-snug text-text transition group-hover:text-primary dark:text-white">
                        {order.title || order.gig?.title}
                      </p>
                      <p className="mt-1 text-xs text-muted">{order.orderNumber}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-border pt-3 dark:border-slate-800">
                    <img src={counterpart?.avatar} alt="" className="h-6 w-6 rounded-full border border-border object-cover dark:border-slate-700" />
                    <span className="truncate text-xs font-medium text-muted">{counterpart?.name}</span>
                  </div>

                  <div className="mt-auto flex items-center justify-between">
                    <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize', STATUS_STYLES[order.status])}>
                      {formatStatus(order.status)}
                    </span>
                    <span className="font-display text-base font-bold text-text dark:text-white">{formatPrice(order.price)}</span>
                  </div>

                  <p className="flex items-center gap-1.5 text-[11px] text-muted">
                    <Clock className="h-3 w-3" />
                    Placed {formatDate(order.createdAt)}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
