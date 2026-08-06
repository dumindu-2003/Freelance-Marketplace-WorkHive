import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, Heart, Search, Star, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../../../services/authService';
import { userService } from '../../../services/userService';
import { useAuth } from '../../../context/AuthContext';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import StarRating from '../../../components/ui/StarRating';
import { formatPrice } from '../../../utils/format';
import cn from '../../../utils/cn';

export default function Wishlist() {
  const { updateUser } = useAuth();
  const [tab, setTab] = useState('gigs');
  const [gigs, setGigs] = useState([]);
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState('');

  const fetchWishlist = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await authService.me();
      setGigs(data.user.savedGigs || []);
      setFreelancers(data.user.savedFreelancers || []);
      updateUser(data.user);
    } catch (err) {
      setError(err.message || 'Failed to load your wishlist.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const removeGig = async (gigId) => {
    setRemovingId(gigId);
    try {
      await userService.saveGig(gigId);
      setGigs((prev) => prev.filter((g) => g._id !== gigId));
      toast.success('Removed from saved gigs.');
    } catch (err) {
      toast.error(err.message || 'Could not update your wishlist.');
    } finally {
      setRemovingId('');
    }
  };

  const removeFreelancer = async (freelancerId) => {
    setRemovingId(freelancerId);
    try {
      await userService.saveFreelancer(freelancerId);
      setFreelancers((prev) => prev.filter((f) => f._id !== freelancerId));
      toast.success('Removed from saved freelancers.');
    } catch (err) {
      toast.error(err.message || 'Could not update your wishlist.');
    } finally {
      setRemovingId('');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error) {
    return <EmptyState icon={Heart} title="Something went wrong" description={error} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-text dark:text-white">Wishlist</h1>
        <p className="mt-1 text-sm text-muted">Gigs and freelancers you've saved for later.</p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('gigs')}
          className={cn(
            'flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition',
            tab === 'gigs'
              ? 'border-primary bg-primary text-white shadow-sm shadow-primary/25'
              : 'border-border bg-white text-muted hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900'
          )}
        >
          Saved Gigs
          <span className={cn('rounded-full px-1.5 text-xs font-bold', tab === 'gigs' ? 'bg-white/25' : 'bg-slate-100 dark:bg-slate-800')}>
            {gigs.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('freelancers')}
          className={cn(
            'flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition',
            tab === 'freelancers'
              ? 'border-primary bg-primary text-white shadow-sm shadow-primary/25'
              : 'border-border bg-white text-muted hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900'
          )}
        >
          Saved Freelancers
          <span className={cn('rounded-full px-1.5 text-xs font-bold', tab === 'freelancers' ? 'bg-white/25' : 'bg-slate-100 dark:bg-slate-800')}>
            {freelancers.length}
          </span>
        </button>
      </div>

      {tab === 'gigs' ? (
        gigs.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No saved gigs yet"
            description="Browse the marketplace and tap the heart icon to save gigs you like."
            action={
              <Link to="/dashboard/browse-gigs" className="btn-primary gap-2">
                <Search className="h-4 w-4" />
                Browse Gigs
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {gigs.map((gig, index) => (
              <motion.div
                key={gig._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.3) }}
                className="card group relative flex flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => removeGig(gig._id)}
                  disabled={removingId === gig._id}
                  aria-label="Remove from saved gigs"
                  className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-danger shadow-sm backdrop-blur transition hover:scale-105 active:scale-95 dark:bg-slate-900/80"
                >
                  <Heart className="h-4.5 w-4.5 fill-danger" />
                </button>
                <Link to={`/gigs/${gig._id}`} className="block aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={gig.images?.[0]}
                    alt={gig.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <Link to={`/gigs/${gig._id}`} className="line-clamp-2 font-display text-sm font-semibold leading-snug text-text hover:text-primary dark:text-white">
                    {gig.title}
                  </Link>
                  <StarRating rating={gig.rating} size="sm" showValue={gig.rating > 0} />
                  <div className="mt-auto flex items-center justify-between border-t border-border pt-3 dark:border-slate-800">
                    <span className="text-[10px] font-medium uppercase tracking-wide text-muted">Starting at</span>
                    <span className="font-display text-base font-bold text-text dark:text-white">{formatPrice(gig.price)}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : freelancers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No saved freelancers yet"
          description="Explore freelancer profiles and save the ones you'd like to work with."
          action={
            <Link to="/dashboard/freelancers" className="btn-primary gap-2">
              <Search className="h-4 w-4" />
              Find Freelancers
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {freelancers.map((freelancer, index) => (
            <motion.div
              key={freelancer._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.3) }}
              className="card relative flex flex-col items-center p-6 text-center"
            >
              <button
                type="button"
                onClick={() => removeFreelancer(freelancer._id)}
                disabled={removingId === freelancer._id}
                aria-label="Remove from saved freelancers"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-danger transition hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Heart className="h-4.5 w-4.5 fill-danger" />
              </button>
              <Link to={`/freelancers/${freelancer._id}`}>
                <img
                  src={freelancer.avatar}
                  alt=""
                  className="h-20 w-20 rounded-full border-2 border-border object-cover dark:border-slate-700"
                />
              </Link>
              <Link
                to={`/freelancers/${freelancer._id}`}
                className="mt-3 flex items-center gap-1.5 font-display text-base font-semibold text-text hover:text-primary dark:text-white"
              >
                {freelancer.name}
                {freelancer.isVerified && <BadgeCheck className="h-4 w-4 text-primary" />}
              </Link>
              {freelancer.title && <p className="mt-0.5 text-sm text-muted">{freelancer.title}</p>}
              <div className="mt-2 flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                <span className="text-sm font-semibold text-text dark:text-white">{Number(freelancer.rating || 0).toFixed(1)}</span>
              </div>
              <Link to={`/freelancers/${freelancer._id}`} className="btn-outline mt-4 w-full text-sm">
                View Profile
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
