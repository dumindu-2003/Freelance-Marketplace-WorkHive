import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { gigService } from '../../services/gigService';
import { userService } from '../../services/userService';
import { orderService } from '../../services/orderService';
import api from '../../services/api';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import StarRating from '../../components/ui/StarRating';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatPrice } from '../../utils/format';
import cn from '../../utils/cn';

const PACKAGE_ORDER = ['basic', 'standard', 'premium'];

export default function GigDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [gig, setGig] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [activePackage, setActivePackage] = useState('basic');
  const [openFaq, setOpenFaq] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);
  const [contacting, setContacting] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [requirements, setRequirements] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchGig = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await gigService.getById(id);
        if (!active) return;
        setGig(data.gig);
        setReviews(data.reviews || []);
        setActiveImage(0);
        const packages = data.gig?.packages || [];
        const defaultPkg = PACKAGE_ORDER.find((name) => packages.some((p) => p.name === name)) || packages[0]?.name;
        setActivePackage(defaultPkg);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load this gig.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchGig();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (user?.savedGigs) {
      const ids = user.savedGigs.map((g) => (typeof g === 'string' ? g : g._id));
      setIsSaved(ids.includes(id));
    } else {
      setIsSaved(false);
    }
  }, [user, id]);

  const orderedPackages = useMemo(() => {
    if (!gig?.packages) return [];
    return [...gig.packages].sort((a, b) => PACKAGE_ORDER.indexOf(a.name) - PACKAGE_ORDER.indexOf(b.name));
  }, [gig]);

  const selectedPackage = orderedPackages.find((pkg) => pkg.name === activePackage) || orderedPackages[0];

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to save this gig.');
      navigate('/login');
      return;
    }
    setSavingFavorite(true);
    const previous = isSaved;
    setIsSaved(!previous);
    try {
      const { data } = await userService.saveGig(id);
      setIsSaved(data.saved);
      toast.success(data.saved ? 'Saved to your favorites.' : 'Removed from favorites.');
    } catch (err) {
      setIsSaved(previous);
      toast.error(err.message || 'Could not update favorites.');
    } finally {
      setSavingFavorite(false);
    }
  };

  const handleContactSeller = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to contact the seller.');
      navigate('/login');
      return;
    }
    if (user?._id === gig.seller._id) return;
    setContacting(true);
    try {
      const { data } = await api.post('/chat', { participantId: gig.seller._id });
      navigate(`/dashboard/messages?c=${data.conversation._id}`);
    } catch (err) {
      toast.error(err.message || 'Could not start a conversation.');
    } finally {
      setContacting(false);
    }
  };

  const openOrderModal = () => {
    if (!isAuthenticated) {
      toast.error('Please log in to place an order.');
      navigate('/login');
      return;
    }
    if (user?._id === gig.seller._id) {
      toast.error('You cannot order your own gig.');
      return;
    }
    setOrderModalOpen(true);
  };

  const handlePlaceOrder = async () => {
    setPlacingOrder(true);
    try {
      const { data } = await orderService.create({
        gigId: gig._id,
        packageType: selectedPackage?.name,
        requirements,
      });
      toast.success('Order created! Redirecting to your order…');
      setOrderModalOpen(false);
      navigate(`/dashboard/orders/${data.order._id}`);
    } catch (err) {
      toast.error(err.message || 'Could not place the order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error || !gig) {
    return (
      <div className="container-app px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShieldCheck}
          title="Gig not found"
          description={error || 'This gig may have been removed or is no longer available.'}
          action={
            <Link to="/marketplace" className="btn-primary">
              Back to Marketplace
            </Link>
          }
        />
      </div>
    );
  }

  const images = gig.images?.length ? gig.images : [];

  return (
    <div className="container-app px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link to="/marketplace" className="hover:text-primary">
          Marketplace
        </Link>
        <span>/</span>
        {gig.category?.name && (
          <>
            <Link to={`/marketplace?category=${gig.category._id}`} className="hover:text-primary">
              {gig.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="truncate text-text dark:text-slate-200">{gig.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold leading-snug text-text dark:text-white sm:text-3xl">
            {gig.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Link to={`/freelancers/${gig.seller._id}`} className="flex items-center gap-2.5">
              <img
                src={gig.seller.avatar}
                alt=""
                className="h-10 w-10 rounded-full border border-border object-cover dark:border-slate-700"
              />
              <span className="flex items-center gap-1 text-sm font-semibold text-text hover:text-primary dark:text-white">
                {gig.seller.name}
                {gig.seller.isVerified && <BadgeCheck className="h-4 w-4 text-primary" />}
              </span>
            </Link>
            <div className="h-5 w-px bg-border dark:bg-slate-700" />
            <StarRating rating={gig.rating} size="sm" />
            <span className="text-sm text-muted">({gig.reviewCount || 0} reviews)</span>
          </div>

          {/* Gallery */}
          <div className="mt-6">
            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
              {images[activeImage] ? (
                <motion.img
                  key={images[activeImage]}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  src={images[activeImage]}
                  alt={`${gig.title} preview ${activeImage + 1}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-muted">No image available</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={image + index}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1}`}
                    aria-current={activeImage === index}
                    className={cn(
                      'h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition',
                      activeImage === index ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                    )}
                  >
                    <img src={image} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <section className="mt-10">
            <h2 className="font-display text-lg font-semibold text-text dark:text-white">About This Gig</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{gig.description}</p>
            {gig.tags?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {gig.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-muted dark:bg-slate-800"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Seller card */}
          <section className="mt-10 card p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-text dark:text-white">About The Seller</h2>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <Link to={`/freelancers/${gig.seller._id}`} className="flex shrink-0 flex-col items-center gap-2 sm:items-start">
                <img
                  src={gig.seller.avatar}
                  alt=""
                  className="h-20 w-20 rounded-full border border-border object-cover dark:border-slate-700"
                />
                <span className="flex items-center gap-1 text-sm font-semibold text-text hover:text-primary dark:text-white">
                  {gig.seller.name}
                  {gig.seller.isVerified && <BadgeCheck className="h-4 w-4 text-primary" />}
                </span>
                {gig.seller.title && <span className="text-xs text-muted">{gig.seller.title}</span>}
              </Link>

              <div className="flex-1">
                <dl className="grid grid-cols-2 gap-4 border-b border-border pb-5 dark:border-slate-800 sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-muted">Rating</dt>
                    <dd className="mt-1 text-sm font-semibold text-text dark:text-white">
                      {Number(gig.seller.rating || 0).toFixed(1)} ★
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Reviews</dt>
                    <dd className="mt-1 text-sm font-semibold text-text dark:text-white">{gig.seller.reviewCount || 0}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Completed</dt>
                    <dd className="mt-1 text-sm font-semibold text-text dark:text-white">{gig.seller.completedOrders || 0}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Response time</dt>
                    <dd className="mt-1 text-sm font-semibold text-text dark:text-white">{gig.seller.responseTime || '—'}</dd>
                  </div>
                </dl>
                {gig.seller.bio && <p className="mt-4 text-sm leading-relaxed text-muted">{gig.seller.bio}</p>}
                {gig.seller.location && (
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
                    <MapPin className="h-4 w-4" />
                    {gig.seller.location}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleContactSeller}
                    disabled={contacting}
                    className="btn-outline gap-2 text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {contacting ? 'Opening chat…' : 'Contact Me'}
                  </button>
                  <Link to={`/freelancers/${gig.seller._id}`} className="btn-ghost text-sm">
                    View Full Profile
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ */}
          {gig.faq?.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-4 font-display text-lg font-semibold text-text dark:text-white">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border dark:divide-slate-800 dark:border-slate-800">
                {gig.faq.map((item, index) => (
                  <div key={item.question + index} className="bg-white dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => setOpenFaq((prev) => (prev === index ? null : index))}
                      aria-expanded={openFaq === index}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-text dark:text-white"
                    >
                      {item.question}
                      <ChevronDown
                        className={cn('h-4 w-4 shrink-0 text-muted transition-transform', openFaq === index && 'rotate-180')}
                      />
                    </button>
                    {openFaq === index && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden px-5 pb-4"
                      >
                        <p className="text-sm leading-relaxed text-muted">{item.answer}</p>
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="mt-10">
            <h2 className="mb-4 font-display text-lg font-semibold text-text dark:text-white">
              Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted dark:border-slate-700">
                No reviews yet. Be the first to order and share your experience.
              </p>
            ) : (
              <div className="space-y-5">
                {reviews.map((review) => (
                  <div key={review._id} className="card p-5">
                    <div className="flex items-center gap-3">
                      <img
                        src={review.reviewer?.avatar}
                        alt=""
                        className="h-10 w-10 rounded-full border border-border object-cover dark:border-slate-700"
                      />
                      <div>
                        <p className="text-sm font-semibold text-text dark:text-white">{review.reviewer?.name}</p>
                        <p className="text-xs text-muted">{formatDate(review.createdAt)}</p>
                      </div>
                      <div className="ml-auto">
                        <StarRating rating={review.rating} size="sm" showValue={false} />
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{review.comment}</p>
                    {review.response && (
                      <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-muted dark:bg-slate-800">
                        <span className="font-semibold text-text dark:text-white">Seller's response: </span>
                        {review.response}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Order sidebar */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card overflow-hidden">
            {orderedPackages.length > 1 && (
              <div className="grid grid-cols-3 border-b border-border dark:border-slate-800">
                {orderedPackages.map((pkg) => (
                  <button
                    key={pkg.name}
                    type="button"
                    onClick={() => setActivePackage(pkg.name)}
                    className={cn(
                      'px-3 py-3 text-center text-sm font-semibold capitalize transition',
                      activePackage === pkg.name
                        ? 'border-b-2 border-primary text-primary'
                        : 'text-muted hover:text-text dark:hover:text-white'
                    )}
                  >
                    {pkg.name}
                  </button>
                ))}
              </div>
            )}

            {selectedPackage && (
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-text dark:text-white">
                    {selectedPackage.title || `${selectedPackage.name} Package`}
                  </h3>
                  <span className="font-display text-xl font-bold text-text dark:text-white">
                    {formatPrice(selectedPackage.price)}
                  </span>
                </div>
                {selectedPackage.description && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{selectedPackage.description}</p>
                )}

                <div className="mt-4 flex items-center gap-5 border-y border-border py-4 dark:border-slate-800">
                  <span className="flex items-center gap-1.5 text-sm text-muted">
                    <Clock className="h-4 w-4" />
                    {selectedPackage.deliveryTime} day{selectedPackage.deliveryTime === 1 ? '' : 's'} delivery
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-muted">
                    <RefreshCw className="h-4 w-4" />
                    {selectedPackage.revisions} revision{selectedPackage.revisions === 1 ? '' : 's'}
                  </span>
                </div>

                {selectedPackage.features?.length > 0 && (
                  <ul className="mt-4 space-y-2.5">
                    {selectedPackage.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-text dark:text-slate-200">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-6 flex items-center gap-2">
                  <button type="button" onClick={openOrderModal} className="btn-primary flex-1">
                    Continue (${selectedPackage.price})
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    disabled={savingFavorite}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? 'Remove from favorites' : 'Save gig'}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border text-muted transition hover:text-danger dark:border-slate-700"
                  >
                    <Heart className={cn('h-5 w-5', isSaved && 'fill-danger text-danger')} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      <Modal
        open={orderModalOpen}
        onClose={() => !placingOrder && setOrderModalOpen(false)}
        title={`Order ${selectedPackage?.name || ''} package`}
        size="md"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
            <div>
              <p className="text-sm font-semibold text-text dark:text-white">{gig.title}</p>
              <p className="text-xs text-muted capitalize">{selectedPackage?.name} package</p>
            </div>
            <p className="font-display text-lg font-bold text-text dark:text-white">
              {formatPrice(selectedPackage?.price)}
            </p>
          </div>

          <div>
            <label htmlFor="requirements" className="label">
              Share your requirements (optional)
            </label>
            <textarea
              id="requirements"
              rows={4}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Describe what you need so the seller can get started quickly…"
              className="input resize-none"
              maxLength={2000}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setOrderModalOpen(false)}
              disabled={placingOrder}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button type="button" onClick={handlePlaceOrder} disabled={placingOrder} className="btn-primary">
              {placingOrder ? 'Placing order…' : 'Confirm & Order'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
