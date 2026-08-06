import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Heart,
  MessageSquare,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { formatPrice, formatRelative, formatStatus } from '../../utils/format';
import cn from '../../utils/cn';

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

const ACCENT_STYLES = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  success: 'bg-success/10 text-success',
  accent: 'bg-accent/10 text-accent',
  danger: 'bg-danger/10 text-danger',
};

function StatCard({ icon: Icon, label, value, accent = 'primary', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="card flex items-center gap-4 p-5"
    >
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', ACCENT_STYLES[accent])}>
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted">{label}</p>
        <p className="mt-0.5 truncate font-display text-xl font-bold text-text dark:text-white">{value}</p>
      </div>
    </motion.div>
  );
}

function buildChartData(recentOrders, valueKey) {
  const now = new Date();
  const months = Array.from({ length: 6 }).map((_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return { key: `${date.getFullYear()}-${date.getMonth()}`, label: date.toLocaleDateString('en-US', { month: 'short' }), value: 0 };
  });

  let hasData = false;
  (recentOrders || []).forEach((order) => {
    if (order.status !== 'completed' && valueKey === 'earnings') return;
    const date = new Date(order.createdAt);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const bucket = months.find((m) => m.key === key);
    if (bucket) {
      bucket.value += valueKey === 'earnings' ? order.price || 0 : 1;
      hasData = true;
    }
  });

  if (!hasData) {
    return months.map((m, i) => ({ ...m, value: [3, 5, 4, 7, 6, 9][i] || 2 }));
  }
  return months;
}

export default function Overview() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await userService.getDashboard();
        if (active) setDashboard(data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load your dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchDashboard();
    return () => {
      active = false;
    };
  }, []);

  const isFreelancer = user?.role === 'freelancer';
  const stats = dashboard?.stats || {};
  const recentOrders = useMemo(() => dashboard?.recentOrders || [], [dashboard]);

  const chartData = useMemo(
    () => buildChartData(recentOrders, isFreelancer ? 'earnings' : 'orders'),
    [recentOrders, isFreelancer]
  );

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Something went wrong"
        description={error}
        action={
          <button type="button" onClick={() => window.location.reload()} className="btn-primary">
            Try again
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-primary to-secondary p-6 text-white shadow-lg shadow-primary/20 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-white/80">
            <Sparkles className="h-4 w-4" />
            Welcome back
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">{user?.name?.split(' ')[0]} 👋</h1>
          <p className="mt-1.5 max-w-md text-sm text-white/85">
            {isFreelancer
              ? "Here's how your freelance business is performing today."
              : 'Track your orders, saved talent, and spending all in one place.'}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          {isFreelancer ? (
            <Link to="/dashboard/gigs/create" className="btn bg-white text-primary hover:bg-white/90">
              <Plus className="h-4 w-4" />
              Create a Gig
            </Link>
          ) : (
            <Link to="/dashboard/browse-gigs" className="btn bg-white text-primary hover:bg-white/90">
              <Search className="h-4 w-4" />
              Browse Gigs
            </Link>
          )}
        </div>
      </div>

      {/* Stats */}
      {isFreelancer ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Wallet} label="Total Earnings" value={formatPrice(stats.earnings)} accent="secondary" delay={0} />
          <StatCard icon={Briefcase} label="Active Orders" value={stats.activeOrders ?? 0} accent="primary" delay={0.05} />
          <StatCard icon={CheckCircle2} label="Completed Orders" value={stats.completedOrders ?? 0} accent="success" delay={0.1} />
          <StatCard icon={Star} label="Your Rating" value={Number(stats.rating || 0).toFixed(1)} accent="accent" delay={0.15} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={ShoppingBag} label="Active Orders" value={stats.activeOrders ?? 0} accent="primary" delay={0} />
          <StatCard icon={CheckCircle2} label="Completed Orders" value={stats.completedOrders ?? 0} accent="success" delay={0.05} />
          <StatCard icon={Wallet} label="Total Spent" value={formatPrice(stats.totalSpent)} accent="secondary" delay={0.1} />
          <StatCard icon={Heart} label="Saved Gigs" value={stats.savedGigs ?? 0} accent="accent" delay={0.15} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chart */}
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-text dark:text-white">
                {isFreelancer ? 'Earnings Overview' : 'Order Activity'}
              </h2>
              <p className="text-xs text-muted">Last 6 months</p>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
              <ArrowUpRight className="h-3.5 w-3.5" />
              Trending up
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="overviewGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} width={40} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                  formatter={(value) => (isFreelancer ? formatPrice(value) : value)}
                />
                <Area type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={2.5} fill="url(#overviewGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profile completion / Quick actions */}
        <div className="flex flex-col gap-6">
          <div className="card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-text dark:text-white">Profile Completion</h2>
              <span className="text-sm font-bold text-primary">{stats.profileCompletion ?? 20}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.profileCompletion ?? 20}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Complete your profile to build trust and get discovered faster.
            </p>
            <Link to="/dashboard/settings" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              Update your profile
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="card flex-1 p-6">
            <h2 className="mb-4 font-display text-sm font-semibold text-text dark:text-white">Quick Actions</h2>
            <div className="space-y-2">
              {(isFreelancer
                ? [
                    { icon: Plus, label: 'Create a new gig', to: '/dashboard/gigs/create' },
                    { icon: Briefcase, label: 'Manage my gigs', to: '/dashboard/gigs' },
                    { icon: ShoppingBag, label: 'View orders', to: '/dashboard/orders' },
                    { icon: MessageSquare, label: 'Open messages', to: '/dashboard/messages' },
                  ]
                : [
                    { icon: Search, label: 'Browse marketplace', to: '/dashboard/browse-gigs' },
                    { icon: Users, label: 'Find freelancers', to: '/dashboard/freelancers' },
                    { icon: ShoppingBag, label: 'View my orders', to: '/dashboard/orders' },
                    { icon: Heart, label: 'View wishlist', to: '/dashboard/wishlist' },
                  ]
              ).map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-text transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <action.icon className="h-4.5 w-4.5" />
                  </span>
                  {action.label}
                  <ArrowUpRight className="ml-auto h-4 w-4 text-muted" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="card p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-text dark:text-white">Recent Orders</h2>
          <Link to="/dashboard/orders" className="text-sm font-semibold text-primary hover:underline">
            View all
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No orders yet"
            description={isFreelancer ? 'Orders from clients will show up here.' : 'Start by exploring the marketplace and placing your first order.'}
            action={
              <Link to={isFreelancer ? '/dashboard/gigs/create' : '/dashboard/browse-gigs'} className="btn-primary">
                {isFreelancer ? 'Create a Gig' : 'Browse Gigs'}
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-border dark:divide-slate-800">
            {recentOrders.map((order) => {
              const counterpart = isFreelancer ? order.client : order.freelancer;
              return (
                <Link
                  key={order._id}
                  to={`/dashboard/orders/${order._id}`}
                  className="flex flex-wrap items-center gap-4 py-4 transition first:pt-0 last:pb-0 hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:flex-nowrap sm:rounded-xl sm:px-3"
                >
                  <img
                    src={order.gig?.images?.[0]}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-xl border border-border object-cover dark:border-slate-700"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text dark:text-white">{order.title || order.gig?.title}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                      <img src={counterpart?.avatar} alt="" className="h-4 w-4 rounded-full object-cover" />
                      {counterpart?.name}
                      <span>·</span>
                      <Clock className="h-3 w-3" />
                      {formatRelative(order.createdAt)}
                    </p>
                  </div>
                  <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold', STATUS_STYLES[order.status])}>
                    {formatStatus(order.status)}
                  </span>
                  <span className="w-20 shrink-0 text-right font-display text-sm font-bold text-text dark:text-white">
                    {formatPrice(order.price)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
