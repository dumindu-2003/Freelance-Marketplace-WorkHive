import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Briefcase, Check, ExternalLink, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../../services/adminService';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import { formatPrice } from '../../../utils/format';
import cn from '../../../utils/cn';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'paused', label: 'Paused' },
];

const STATUS_STYLES = {
  approved: 'bg-success/10 text-success',
  pending: 'bg-accent/10 text-accent',
  draft: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  rejected: 'bg-danger/10 text-danger',
  paused: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
};

export default function AdminGigs() {
  const [gigs, setGigs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    setPage(1);
  }, [status]);

  useEffect(() => {
    let active = true;
    const fetchGigs = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await adminService.gigs({ status: status || undefined, page, limit: 12 });
        if (!active) return;
        setGigs(data.gigs || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err) {
        if (active) setError(err.message || 'Failed to load gigs.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchGigs();
    return () => {
      active = false;
    };
  }, [status, page]);

  const moderate = async (gig, payload, message) => {
    setUpdatingId(gig._id);
    try {
      const { data } = await adminService.moderateGig(gig._id, payload);
      setGigs((prev) => prev.map((g) => (g._id === gig._id ? { ...g, ...data.gig } : g)));
      toast.success(message);
    } catch (err) {
      toast.error(err.message || 'Could not update this gig.');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-text dark:text-white">Gigs</h1>
        <p className="mt-1 text-sm text-muted">Review, approve, and moderate marketplace listings.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value || 'all'}
            type="button"
            onClick={() => setStatus(tab.value)}
            className={cn(
              'shrink-0 rounded-xl border px-4 py-2 text-sm font-semibold transition',
              status === tab.value
                ? 'border-primary bg-primary text-white shadow-sm shadow-primary/25'
                : 'border-border bg-white text-muted hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner className="h-10 w-10" />
        </div>
      ) : error ? (
        <EmptyState icon={AlertTriangle} title="Something went wrong" description={error} />
      ) : gigs.length === 0 ? (
        <EmptyState icon={Briefcase} title="No gigs found" description="No listings match this filter." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {gigs.map((gig) => (
              <div key={gig._id} className="card flex flex-col overflow-hidden">
                <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img src={gig.images?.[0]} alt={gig.title} className="h-full w-full object-cover" />
                  <span className={cn('absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize', STATUS_STYLES[gig.status])}>
                    {gig.status}
                  </span>
                  {gig.isFeatured && (
                    <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-white">
                      <Star className="h-3 w-3 fill-white" />
                      Featured
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <Link to={`/gigs/${gig._id}`} target="_blank" className="line-clamp-2 flex items-center gap-1.5 font-display text-sm font-semibold text-text hover:text-primary dark:text-white">
                    {gig.title}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                  <p className="text-xs text-muted">
                    by {gig.seller?.name} · {gig.category?.name}
                  </p>
                  <p className="mt-auto font-display text-base font-bold text-text dark:text-white">{formatPrice(gig.price)}</p>

                  <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3 dark:border-slate-800">
                    {gig.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => moderate(gig, { status: 'approved' }, 'Gig approved.')}
                        disabled={updatingId === gig._id}
                        className="flex items-center gap-1.5 rounded-lg bg-success/10 px-2.5 py-1.5 text-xs font-semibold text-success hover:bg-success/20"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                    {gig.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => moderate(gig, { status: 'rejected' }, 'Gig rejected.')}
                        disabled={updatingId === gig._id}
                        className="flex items-center gap-1.5 rounded-lg bg-danger/10 px-2.5 py-1.5 text-xs font-semibold text-danger hover:bg-danger/20"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => moderate(gig, { isFeatured: !gig.isFeatured }, gig.isFeatured ? 'Removed from featured.' : 'Gig featured.')}
                      disabled={updatingId === gig._id}
                      className={cn(
                        'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold',
                        gig.isFeatured ? 'bg-accent/10 text-accent hover:bg-accent/20' : 'bg-slate-100 text-muted hover:bg-slate-200 dark:bg-slate-800'
                      )}
                    >
                      <Star className="h-3.5 w-3.5" />
                      {gig.isFeatured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      onClick={() => moderate(gig, { isActive: !gig.isActive }, gig.isActive ? 'Gig paused.' : 'Gig activated.')}
                      disabled={updatingId === gig._id}
                      className="ml-auto flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200"
                    >
                      {gig.isActive ? 'Pause' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
