import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import cn from '../../utils/cn';

const FALLBACK =
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80';

export default function SafeImage({
  src,
  alt = '',
  className,
  fallback = FALLBACK,
  showPlaceholder = true,
}) {
  const [currentSrc, setCurrentSrc] = useState(src || fallback);
  const [failed, setFailed] = useState(false);

  if (failed && !showPlaceholder) return null;

  if (failed) {
    return (
      <div className={cn('flex h-full w-full items-center justify-center bg-slate-100 text-muted dark:bg-slate-800', className)}>
        <ImageOff className="h-8 w-8" />
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => {
        if (currentSrc !== fallback) {
          setCurrentSrc(fallback);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}
