import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, Clock, Pencil, Trash2 } from 'lucide-react';
import StarRating from '../ui/StarRating';
import SafeImage from '../ui/SafeImage';
import { formatPrice } from '../../utils/format';
import cn from '../../utils/cn';

const STATUS_STYLES = {
  approved: 'bg-success/10 text-success',
  pending: 'bg-accent/10 text-accent',
  draft: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  rejected: 'bg-danger/10 text-danger',
  paused: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
};

export default function GigCard({
  gig,
  isSaved = false,
  onToggleSave,
  manageMode = false,
  onEdit,
  onDelete,
  className,
}) {
  if (!gig) return null;

  const { _id, title, images, price, deliveryTime, rating, reviewCount, seller, category, status } = gig;
  const image = images?.[0];
  const gigLink = `/gigs/${_id}`;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'card group relative flex flex-col overflow-hidden transition-shadow hover:shadow-xl',
        className
      )}
    >
      <Link to={gigLink} className="relative block aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <SafeImage
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {category?.name && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-text shadow-sm backdrop-blur dark:bg-slate-900/80 dark:text-slate-100">
            {category.name}
          </span>
        )}
      </Link>

      {!manageMode && typeof onToggleSave === 'function' && (
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            onToggleSave(_id);
          }}
          aria-pressed={isSaved}
          aria-label={isSaved ? 'Remove from saved gigs' : 'Save gig to favorites'}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-muted shadow-sm backdrop-blur transition hover:text-danger active:scale-90 dark:bg-slate-900/80 dark:text-slate-300"
        >
          <svg
            viewBox="0 0 24 24"
            className={cn('h-4.5 w-4.5', isSaved ? 'fill-danger stroke-danger' : 'fill-none stroke-current')}
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 21s-7.5-4.6-10-9.1C.5 8.5 2 4.8 5.6 4.1c2-.4 4 .5 5.4 2.3 1.4-1.8 3.4-2.7 5.4-2.3C20 4.8 21.5 8.5 20 11.9 17.5 16.4 12 21 12 21z"
            />
          </svg>
        </button>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        <Link to={gigLink} className="flex items-center gap-2 focus-visible:outline-none">
          <img
            src={seller?.avatar}
            alt=""
            className="h-6 w-6 shrink-0 rounded-full border border-border object-cover dark:border-slate-700"
          />
          <span className="truncate text-sm font-medium text-muted">{seller?.name}</span>
          {seller?.isVerified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-label="Verified seller" />}
        </Link>

        <Link
          to={gigLink}
          className="line-clamp-2 font-display text-sm font-semibold leading-snug text-text transition hover:text-primary dark:text-white"
        >
          {title}
        </Link>

        <div className="flex items-center gap-1.5">
          <StarRating rating={rating} size="sm" showValue={rating > 0} />
          {reviewCount > 0 && <span className="text-xs text-muted">({reviewCount})</span>}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-3 dark:border-slate-800">
          <span className="flex items-center gap-1 text-xs font-medium text-muted">
            <Clock className="h-3.5 w-3.5" />
            {deliveryTime} day{deliveryTime === 1 ? '' : 's'}
          </span>
          <span className="text-right">
            <span className="block text-[10px] font-medium uppercase tracking-wide text-muted">Starting at</span>
            <span className="font-display text-base font-bold text-text dark:text-white">{formatPrice(price)}</span>
          </span>
        </div>

        {manageMode && (
          <div className="flex items-center gap-2 border-t border-border pt-3 dark:border-slate-800">
            <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize', STATUS_STYLES[status] || STATUS_STYLES.draft)}>
              {status}
            </span>
            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onEdit?.(gig)}
                className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-text transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(gig)}
                aria-label={`Delete ${title}`}
                className="flex items-center justify-center rounded-xl border border-border p-1.5 text-danger transition hover:border-danger hover:bg-danger/10 dark:border-slate-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
}
