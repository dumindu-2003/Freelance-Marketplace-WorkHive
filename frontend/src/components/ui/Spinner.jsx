import cn from '../../utils/cn';

export default function Spinner({ className = 'h-8 w-8' }) {
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-primary/20 border-t-primary',
        className
      )}
      role="status"
      aria-label="Loading"
    />
  );
}
