import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Eye, ShoppingBag, Star, TrendingUp } from 'lucide-react';
import { gigService } from '../../services/gigService';
import { userService } from '../../services/userService';
import Spinner from '../../components/ui/Spinner';
import { formatPrice } from '../../utils/format';

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [gigs, setGigs] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, gigsRes] = await Promise.all([
          userService.getDashboard(),
          gigService.getMine(),
        ]);
        setStats(dashRes.data.stats);
        setGigs(gigsRes.data.gigs || []);
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const chartData = gigs.slice(0, 8).map((gig) => ({
    name: gig.title.slice(0, 18) + (gig.title.length > 18 ? '…' : ''),
    views: gig.views || 0,
    sales: gig.sales || 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-text dark:text-white">Analytics</h1>
        <p className="mt-1 text-sm text-muted">Track how your gigs and earnings perform.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Earnings', value: formatPrice(stats?.earnings || 0), icon: TrendingUp },
          { label: 'Active Orders', value: stats?.activeOrders || 0, icon: ShoppingBag },
          { label: 'Avg. Rating', value: Number(stats?.rating || 0).toFixed(1), icon: Star },
          {
            label: 'Total Views',
            value: gigs.reduce((sum, g) => sum + (g.views || 0), 0),
            icon: Eye,
          },
        ].map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="card p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">{item.label}</p>
              <item.icon className="h-5 w-5 text-primary" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold text-text dark:text-white">
              {item.value}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="font-display text-lg font-semibold text-text dark:text-white">
          Gig performance
        </h2>
        <p className="mb-6 text-sm text-muted">Views and sales across your active gigs</p>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData.length ? chartData : [{ name: 'No data', views: 0, sales: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="views" fill="#2563EB" radius={[8, 8, 0, 0]} />
              <Bar dataKey="sales" fill="#14B8A6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
