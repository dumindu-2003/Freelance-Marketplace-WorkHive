import { Star } from 'lucide-react';
import cn from '../../utils/cn';

export default function StarRating({ rating = 0, size = 'sm', showValue = true }) {
  const sizeClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5';

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            sizeClass,
            star <= Math.round(rating) ? 'fill-accent text-accent' : 'fill-slate-200 text-slate-200'
          )}
        />
      ))}
      {showValue && (
        <span className="ml-1 text-sm font-semibold text-text dark:text-slate-100">
          {Number(rating || 0).toFixed(1)}
        </span>
      )}
    </div>
  );
}
