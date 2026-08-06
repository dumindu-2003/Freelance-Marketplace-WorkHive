import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { Filter, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { gigService } from '../../services/gigService';
import { userService } from '../../services/userService';
import api from '../../services/api';
import GigCard from '../../components/gigs/GigCard';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import useDebounce from '../../hooks/useDebounce';
import { useAuth } from '../../context/AuthContext';
import cn from '../../utils/cn';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'popular', label: 'Best Selling' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

const DELIVERY_OPTIONS = [
  { value: '', label: 'Any delivery time' },
  { value: '1', label: 'Express 24H' },
  { value: '3', label: 'Up to 3 days' },
  { value: '7', label: 'Up to 7 days' },
  { value: '30', label: 'Up to 30 days' },
];

const RATING_OPTIONS = [4.5, 4, 3, 2];

function CategoryIcon({ name, className }) {
  const Icon = Icons[name] || Icons.Briefcase;
  return <Icon className={className} />;
}

export default function Marketplace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  const [categories, setCategories] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [savedIds, setSavedIds] = useState(new Set());

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [priceRange, setPriceRange] = useState({
    min: searchParams.get('minPrice') || '',
    max: searchParams.get('maxPrice') || '',
  });

  const debouncedSearch = useDebounce(searchInput, 400);
  const debouncedPrice = useDebounce(priceRange, 500);

  const categoryParam = searchParams.get('category') || '';
  const minRating = searchParams.get('minRating') || '';
  const deliveryTime = searchParams.get('deliveryTime') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    let mounted = true;
    api
      .get('/categories')
      .then(({ data }) => {
        if (mounted) setCategories(data.categories || []);
      })
      .catch(() => {
        if (mounted) setCategories([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (user?.savedGigs) {
      setSavedIds(new Set(user.savedGigs.map((gig) => (typeof gig === 'string' ? gig : gig._id))));
    } else {
      setSavedIds(new Set());
    }
  }, [user]);

  const updateParams = useCallback(
    (updates, { resetPage = true } = {}) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([key, value]) => {
          if (value === '' || value === null || value === undefined) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        });
        if (resetPage) next.delete('page');
        return next;
      });
    },
    [setSearchParams]
  );

  useEffect(() => {
    if (debouncedSearch !== (searchParams.get('search') || '')) {
      updateParams({ search: debouncedSearch });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    const currentMin = searchParams.get('minPrice') || '';
    const currentMax = searchParams.get('maxPrice') || '';
    if (debouncedPrice.min !== currentMin || debouncedPrice.max !== currentMax) {
      updateParams({ minPrice: debouncedPrice.min, maxPrice: debouncedPrice.max });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedPrice]);

  const resolvedCategoryId = useMemo(() => {
    if (!categoryParam) return '';
    const match = categories.find((cat) => cat.slug === categoryParam || cat._id === categoryParam);
    return match?._id || categoryParam;
  }, [categoryParam, categories]);

  const activeCategory = useMemo(
    () => categories.find((cat) => cat._id === resolvedCategoryId),
    [categories, resolvedCategoryId]
  );

  useEffect(() => {
    let active = true;
    const fetchGigs = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {
          search: searchParams.get('search') || undefined,
          category: resolvedCategoryId || undefined,
          minPrice: searchParams.get('minPrice') || undefined,
          maxPrice: searchParams.get('maxPrice') || undefined,
          minRating: minRating || undefined,
          deliveryTime: deliveryTime || undefined,
          sort,
          page,
          limit: 12,
        };
        const { data } = await gigService.getAll(params);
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
  }, [searchParams, resolvedCategoryId, minRating, deliveryTime, sort, page]);

  const handleToggleSave = async (gigId) => {
    if (!isAuthenticated) {
      toast.error('Please log in to save gigs.');
      return;
    }
    const wasSaved = savedIds.has(gigId);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (wasSaved) next.delete(gigId);
      else next.add(gigId);
      return next;
    });
    try {
      const { data } = await userService.saveGig(gigId);
      toast.success(data.saved ? 'Saved to your favorites.' : 'Removed from favorites.');
    } catch (err) {
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.add(gigId);
        else next.delete(gigId);
        return next;
      });
      toast.error(err.message || 'Could not update favorites.');
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setPriceRange({ min: '', max: '' });
    setSearchParams({});
  };

  const activeFilterCount = [categoryParam, priceRange.min, priceRange.max, minRating, deliveryTime].filter(
    Boolean
  ).length;

  const filtersContent = (
    <div className="space-y-7">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-text dark:text-white">Category</h3>
          {categoryParam && (
            <button
              type="button"
              onClick={() => updateParams({ category: '' })}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Reset
            </button>
          )}
        </div>
        <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => updateParams({ category: '' })}
            className={cn(
              'flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition',
              !categoryParam
                ? 'bg-primary/10 text-primary'
                : 'text-muted hover:bg-slate-100 dark:hover:bg-slate-800'
            )}
          >
            All categories
          </button>
          {categories.map((category) => (
            <button
              key={category._id}
              type="button"
              onClick={() => updateParams({ category: category._id })}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition',
                resolvedCategoryId === category._id
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted hover:bg-slate-100 dark:hover:bg-slate-800'
              )}
            >
              <CategoryIcon name={category.icon} className="h-4 w-4 shrink-0" />
              <span className="truncate">{category.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-semibold text-text dark:text-white">Budget</h3>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">$</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={priceRange.min}
              onChange={(e) => setPriceRange((prev) => ({ ...prev, min: e.target.value }))}
              placeholder="Min"
              aria-label="Minimum price"
              className="input !py-2 pl-6 text-sm"
            />
          </div>
          <span className="text-muted">–</span>
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">$</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={priceRange.max}
              onChange={(e) => setPriceRange((prev) => ({ ...prev, max: e.target.value }))}
              placeholder="Max"
              aria-label="Maximum price"
              className="input !py-2 pl-6 text-sm"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-semibold text-text dark:text-white">Seller Rating</h3>
        <div className="space-y-1">
          {RATING_OPTIONS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => updateParams({ minRating: minRating === String(value) ? '' : String(value) })}
              className={cn(
                'flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition',
                minRating === String(value)
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted hover:bg-slate-100 dark:hover:bg-slate-800'
              )}
            >
              <span className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'h-3.5 w-3.5',
                      i < Math.round(value) ? 'fill-accent text-accent' : 'fill-slate-200 text-slate-200'
                    )}
                  />
                ))}
              </span>
              {value}+ &amp; up
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-semibold text-text dark:text-white">Delivery Time</h3>
        <select
          value={deliveryTime}
          onChange={(e) => updateParams({ deliveryTime: e.target.value })}
          className="input !py-2.5 text-sm"
          aria-label="Delivery time"
        >
          {DELIVERY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {activeFilterCount > 0 && (
        <button type="button" onClick={clearFilters} className="btn-outline w-full text-sm">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="section-padding !py-10">
      <div className="container-app px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-text dark:text-white sm:text-3xl">
            {activeCategory ? activeCategory.name : 'Explore Services'}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Discover talented freelancers ready to bring your project to life.
          </p>

          <div className="relative mt-5 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search for any service..."
              aria-label="Search gigs"
              className="input !py-3 pl-11"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="card sticky top-24 p-5">{filtersContent}</div>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">
                {loading ? 'Searching…' : `${pagination.total} service${pagination.total === 1 ? '' : 's'} available`}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="btn-outline relative gap-2 px-3.5 py-2 text-sm lg:hidden"
                >
                  <Filter className="h-4 w-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <div className="relative">
                  <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <select
                    value={sort}
                    onChange={(e) => updateParams({ sort: e.target.value }, { resetPage: false })}
                    aria-label="Sort gigs"
                    className="input !w-auto !py-2 pl-9 pr-8 text-sm"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-[40vh] items-center justify-center">
                <Spinner className="h-10 w-10" />
              </div>
            ) : error ? (
              <EmptyState
                icon={Icons.AlertTriangle}
                title="Something went wrong"
                description={error}
                action={
                  <button type="button" onClick={() => setSearchParams(new URLSearchParams(searchParams))} className="btn-primary">
                    Try again
                  </button>
                }
              />
            ) : gigs.length === 0 ? (
              <EmptyState
                icon={Icons.SearchX}
                title="No services found"
                description="Try adjusting your filters or search for something else."
                action={
                  <button type="button" onClick={clearFilters} className="btn-primary">
                    Clear filters
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {gigs.map((gig) => (
                    <GigCard
                      key={gig._id}
                      gig={gig}
                      isSaved={savedIds.has(gig._id)}
                      onToggleSave={handleToggleSave}
                    />
                  ))}
                </div>
                <Pagination
                  page={pagination.page}
                  pages={pagination.pages}
                  onChange={(nextPage) => {
                    updateParams({ page: nextPage }, { resetPage: false });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-[90] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-dark/50 backdrop-blur-sm"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="absolute left-0 top-0 flex h-full w-[85%] max-w-sm flex-col bg-white shadow-2xl dark:bg-slate-900"
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4 dark:border-slate-800">
                <h2 className="font-display text-base font-semibold text-text dark:text-white">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-xl p-2 text-muted hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-5">{filtersContent}</div>
              <div className="border-t border-border p-4 dark:border-slate-800">
                <button type="button" onClick={() => setMobileFiltersOpen(false)} className="btn-primary w-full">
                  Show {pagination.total} results
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
