import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Plus, ShoppingBag, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { gigService } from '../../../services/gigService';
import GigCard from '../../../components/gigs/GigCard';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import Modal from '../../../components/ui/Modal';

export default function MyGigs() {
  const navigate = useNavigate();
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [gigToDelete, setGigToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGigs = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await gigService.getMine();
      setGigs(data.gigs || []);
    } catch (err) {
      setError(err.message || 'Failed to load your gigs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGigs();
  }, []);

  const handleDelete = async () => {
    if (!gigToDelete) return;
    setDeleting(true);
    try {
      await gigService.remove(gigToDelete._id);
      setGigs((prev) => prev.filter((gig) => gig._id !== gigToDelete._id));
      toast.success('Gig deleted successfully.');
      setGigToDelete(null);
    } catch (err) {
      toast.error(err.message || 'Could not delete this gig.');
    } finally {
      setDeleting(false);
    }
  };

  const totals = gigs.reduce(
    (acc, gig) => ({
      views: acc.views + (gig.views || 0),
      sales: acc.sales + (gig.sales || 0),
    }),
    { views: 0, sales: 0 }
  );

  return (
    <div className="container-app px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-text dark:text-white">My Gigs</h1>
          <p className="mt-1 text-sm text-muted">Manage the services you offer on WorkHive.</p>
        </div>
        <Link to="/dashboard/gigs/new" className="btn-primary gap-2">
          <Plus className="h-4 w-4" />
          Create New Gig
        </Link>
      </div>

      {!loading && gigs.length > 0 && (
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="card flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-muted">Active Gigs</p>
              <p className="font-display text-xl font-bold text-text dark:text-white">{gigs.length}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
              <Eye className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-muted">Total Views</p>
              <p className="font-display text-xl font-bold text-text dark:text-white">{totals.views}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Star className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-muted">Total Sales</p>
              <p className="font-display text-xl font-bold text-text dark:text-white">{totals.sales}</p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner className="h-10 w-10" />
        </div>
      ) : error ? (
        <EmptyState
          icon={ShoppingBag}
          title="Something went wrong"
          description={error}
          action={
            <button type="button" onClick={fetchGigs} className="btn-primary">
              Try again
            </button>
          }
        />
      ) : gigs.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="You haven't created any gigs yet"
          description="Start selling your skills by creating your first gig listing."
          action={
            <Link to="/dashboard/gigs/new" className="btn-primary">
              Create Your First Gig
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {gigs.map((gig) => (
            <GigCard
              key={gig._id}
              gig={gig}
              manageMode
              onEdit={(g) => navigate(`/dashboard/gigs/${g._id}/edit`)}
              onDelete={setGigToDelete}
            />
          ))}
        </div>
      )}

      <Modal open={!!gigToDelete} onClose={() => !deleting && setGigToDelete(null)} title="Delete Gig" size="sm">
        <p className="text-sm text-muted">
          Are you sure you want to delete <span className="font-semibold text-text dark:text-white">{gigToDelete?.title}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={() => setGigToDelete(null)} disabled={deleting} className="btn-ghost">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="btn bg-danger text-white hover:bg-red-600 active:scale-[0.98]"
          >
            {deleting ? 'Deleting…' : 'Delete Gig'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
