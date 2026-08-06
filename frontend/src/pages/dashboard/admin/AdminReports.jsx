import { useEffect, useState } from 'react';
import * as Icons from 'lucide-react';
import { AlertTriangle, Award, Briefcase, Star, Trophy } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminService } from '../../../services/adminService';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import { formatPrice } from '../../../utils/format';

function CategoryIcon({ name, className }) {
  const Icon = Icons[name] || Icons.Briefcase;
  return <Icon className={className} />;
}

const RANK_STYLES = ['bg-accent text-white', 'bg-slate-400 text-white', 'bg-amber-700 text-white'];

export default function AdminReports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchReports = async () => {
      setLoading(true);
      setError('');
      try {
        const { data: res } = await adminService.reports();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load reports.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchReports();
    return () => {
      active = false;
    };
  }, []);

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

  const chartData = (data?.categoryStats || []).map((cat) => ({ name: cat.name, gigs: cat.gigCount || 0 }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-text dark:text-white">Reports</h1>
        <p className="mt-1 text-sm text-muted">Insights into top performers and category demand.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top freelancers */}
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-text dark:text-white">
            <Trophy className="h-5 w-5 text-accent" />
            Top Freelancers
          </h2>
          {!data?.topFreelancers?.length ? (
            <p className="py-8 text-center text-sm text-muted">No data available yet.</p>
          ) : (
            <div className="space-y-3">
              {data.topFreelancers.map((freelancer, index) => (
                <div key={freelancer._id} className="flex items-center gap-3 rounded-xl px-2 py-1.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      RANK_STYLES[index] || 'bg-slate-100 text-muted dark:bg-slate-800'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <img src={freelancer.avatar} alt="" className="h-9 w-9 shrink-0 rounded-full border border-border object-cover dark:border-slate-700" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text dark:text-white">{freelancer.name}</p>
                    <p className="flex items-center gap-1 text-xs text-muted">
                      <Star className="h-3 w-3 fill-accent text-accent" />
                      {Number(freelancer.rating || 0).toFixed(1)} · {freelancer.completedOrders || 0} orders
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-text dark:text-white">{formatPrice(freelancer.totalEarnings)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top gigs */}
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-text dark:text-white">
            <Award className="h-5 w-5 text-primary" />
            Top Gigs
          </h2>
          {!data?.topGigs?.length ? (
            <p className="py-8 text-center text-sm text-muted">No data available yet.</p>
          ) : (
            <div className="space-y-3">
              {data.topGigs.map((gig, index) => (
                <div key={gig._id} className="flex items-center gap-3 rounded-xl px-2 py-1.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      RANK_STYLES[index] || 'bg-slate-100 text-muted dark:bg-slate-800'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <img src={gig.images?.[0]} alt="" className="h-9 w-9 shrink-0 rounded-lg border border-border object-cover dark:border-slate-700" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text dark:text-white">{gig.title}</p>
                    <p className="truncate text-xs text-muted">by {gig.seller?.name} · {gig.sales || 0} sales</p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-text dark:text-white">{formatPrice(gig.price)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category stats */}
      <div className="card p-6">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-text dark:text-white">
          <Briefcase className="h-5 w-5 text-secondary" />
          Category Demand
        </h2>
        {chartData.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No category data available yet.</p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} interval={0} angle={-20} textAnchor="end" height={60} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} width={30} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="gigs" fill="#14b8a6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {data?.categoryStats?.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {data.categoryStats.map((category) => (
              <div key={category._id} className="flex items-center gap-2.5 rounded-xl border border-border p-3 dark:border-slate-800">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
                  <CategoryIcon name={category.icon} className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-text dark:text-white">{category.name}</p>
                  <p className="text-[11px] text-muted">{category.gigCount || 0} gigs</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
