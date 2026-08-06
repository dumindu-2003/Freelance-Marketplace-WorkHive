import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, Briefcase, MapPin } from 'lucide-react';
import StarRating from '../ui/StarRating';
import { formatPrice } from '../../utils/format';
import cn from '../../utils/cn';

export default function FreelancerCard({ freelancer, isSaved = false, onToggleSave, className }) {
  if (!freelancer) return null;

  const {
    _id,
    name,
    avatar,
    title,
    bio,
    skills = [],
    rating,
    reviewCount,
    hourlyRate,
    isOnline,
    isVerified,
    location,
    completedOrders,
  } = freelancer;

  const profileLink = `/freelancers/${_id}`;
  const visibleSkills = skills.slice(0, 3);
  const extraSkillCount = skills.length - visibleSkills.length;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={cn('card group relative flex flex-col p-6 transition-shadow hover:shadow-xl', className)}
    >
      {typeof onToggleSave === 'function' && (
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            onToggleSave(_id);
          }}
          aria-pressed={isSaved}
          aria-label={isSaved ? 'Remove from saved freelancers' : 'Save freelancer'}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-slate-100 hover:text-danger active:scale-90 dark:hover:bg-slate-800"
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

      <Link to={profileLink} className="flex flex-col items-center text-center focus-visible:outline-none">
        <div className="relative">
          <img
            src={avatar}
            alt=""
            className="h-20 w-20 rounded-full border-2 border-border object-cover dark:border-slate-700"
          />
          {isOnline && (
            <span
              className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-success dark:border-slate-900"
              aria-label="Online now"
            />
          )}
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          <h3 className="font-display text-base font-semibold text-text transition group-hover:text-primary dark:text-white">
            {name}
          </h3>
          {isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Verified freelancer" />}
        </div>

        {title && <p className="mt-0.5 line-clamp-1 text-sm font-medium text-muted">{title}</p>}

        <div className="mt-2 flex items-center gap-1.5">
          <StarRating rating={rating} size="sm" showValue={rating > 0} />
          {reviewCount > 0 && <span className="text-xs text-muted">({reviewCount})</span>}
        </div>
      </Link>

      {bio && <p className="mt-3 line-clamp-2 text-center text-sm leading-relaxed text-muted">{bio}</p>}

      {visibleSkills.length > 0 && (
        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {visibleSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary"
            >
              {skill}
            </span>
          ))}
          {extraSkillCount > 0 && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-muted dark:bg-slate-800">
              +{extraSkillCount}
            </span>
          )}
        </div>
      )}

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-muted dark:border-slate-800">
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" />
          {location || 'Remote'}
        </span>
        <span className="flex items-center gap-1.5">
          <Briefcase className="h-3.5 w-3.5" />
          {completedOrders || 0} orders
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span>
          {hourlyRate > 0 ? (
            <>
              <span className="font-display text-lg font-bold text-text dark:text-white">{formatPrice(hourlyRate)}</span>
              <span className="text-xs text-muted"> /hr</span>
            </>
          ) : (
            <span className="text-sm font-medium text-muted">Rate on request</span>
          )}
        </span>
        <Link to={profileLink} className="btn-outline px-4 py-2 text-xs">
          View Profile
        </Link>
      </div>
    </motion.article>
  );
}
