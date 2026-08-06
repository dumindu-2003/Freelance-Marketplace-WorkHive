import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  DollarSign,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminService } from '../../../services/adminService';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import { formatDate, formatPrice, formatStatus } from '../../../utils/format';
import cn from '../../../utils/cn';

const ACCENT_STYLES = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  success: 'bg-success/10 text-success',
  accent: 'bg-accent/10 text-accent',
};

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

function StatCard({ icon: Icon, label, value, accent = 'primary', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      className="card flex items-center gap-3.5 p-4"
    >
      <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', ACCENT_STYLES[accent])}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted">{label}</p>
        <p className="truncate font-display text-lg font-bold text-text dark:text-white">{value}</p>
      </div>
    </motion.div>
  );
}

function monthLabel(key) {
  if (!key) return '';
  const [year, month] = key.split('-');
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchStats = async () => {
      setLoading(true);
      setError('');
      try {
        const { data: res } = await adminService.stats();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load admin dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchStats();
    return () => {
      active = false;
    };
  }, []);

  const chartData = useMemo(
    () => (data?.monthlyOrders || []).map((entry) => ({ label: monthLabel(entry._id), count: entry.count, revenue: entry.revenue })),
    [data]
  );

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error) {
    return <EmptyState icon={AlertTriangle} title="Something went wrong" description={error} />;
  }

  const stats = data?.stats || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 rounded-2xl bg-gradient-to-br from-primary to-secondary p-6 text-white shadow-lg shadow-primary/20 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-white/80">
            <ShieldCheck className="h-4 w-4" />
            Admin Console
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Platform Overview</h1>
          <p className="mt-1.5 max-w-md text-sm text-white/85">Monitor growth, revenue, and activity across WorkHive.</p>
        </div>
        <Sparkles className="hidden h-16 w-16 text-white/20 sm:block" />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard icon={Users} label="Total Users" value={stats.totalUsers ?? 0} accent="primary" delay={0} />
        <StatCard icon={Briefcase} label="Freelancers" value={stats.freelancers ?? 0} accent="secondary" delay={0.03} />
        <StatCard icon={Users} label="Clients" value={stats.clients ?? 0} accent="accent" delay={0.06} />
        <StatCard icon={DollarSign} label="Revenue" value={formatPrice(stats.revenue)} accent="success" delay={0.09} />
        <StatCard icon={ShoppingBag} label="Total Gigs" value={stats.totalGigs ?? 0} accent="primary" delay={0.12} />
        <StatCard icon={CheckCircle2} label="Active Gigs" value={stats.activeGigs ?? 0} accent="secondary" delay={0.15} />
        <StatCard icon={ShoppingBag} label="Total Orders" value={stats.totalOrders ?? 0} accent="accent" delay={0.18} />
        <StatCard icon={CheckCircle2} label="Completed Orders" value={stats.completedOrders ?? 0} accent="success" delay={0.21} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 font-display text-base font-semibold text-text dark:text-white">Revenue Trend</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="adminRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} width={40} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} formatter={(value) => formatPrice(value)} />
                <Area type="monotone" dataKey="revenue" stroke="#14b8a6" strokeWidth={2.5} fill="url(#adminRevenueGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 font-display text-base font-semibold text-text dark:text-white">Order Volume</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} width={30} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-text dark:text-white">Recent Users</h2>
            <Link to="/dashboard/users" className="text-sm font-semibold text-primary hover:underline">
              View all
            </Link>
          </div>
          {!data?.recentUsers?.length ? (
            <p className="py-8 text-center text-sm text-muted">No users yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentUsers.map((u) => (
                <div key={u._id} className="flex items-center gap-3">
                  <img src={u.avatar} alt="" className="h-9 w-9 rounded-full border border-border object-cover dark:border-slate-700" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text dark:text-white">{u.name}</p>
                    <p className="truncate text-xs text-muted">{u.email}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold capitalize text-muted dark:bg-slate-800">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-text dark:text-white">Recent Orders</h2>
            <Link to="/dashboard/orders" className="text-sm font-semibold text-primary hover:underline">
              View all
            </Link>
          </div>
          {!data?.recentOrders?.length ? (
            <p className="py-8 text-center text-sm text-muted">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentOrders.map((order) => (
                <Link
                  key={order._id}
                  to={`/dashboard/orders/${order._id}`}
                  className="flex items-center justify-between gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text dark:text-white">{order.title}</p>
                    <p className="text-xs text-muted">
                      {order.client?.name} → {order.freelancer?.name} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold', STATUS_STYLES[order.status])}>
                    {formatStatus(order.status)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
