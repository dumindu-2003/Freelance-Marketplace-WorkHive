import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Filter, Search, Star, UserX, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../../services/userService';
import FreelancerCard from '../../components/freelancers/FreelancerCard';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import useDebounce from '../../hooks/useDebounce';
import { useAuth } from '../../context/AuthContext';
import cn from '../../utils/cn';

const SORT_OPTIONS = [
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'rate_asc', label: 'Rate: Low to High' },
  { value: 'rate_desc', label: 'Rate: High to Low' },
];

const RATING_OPTIONS = [4.5, 4, 3, 2];

export default function Freelancers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  const [freelancers, setFreelancers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [savedIds, setSavedIds] = useState(new Set());

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [skillsInput, setSkillsInput] = useState(searchParams.get('skills') || '');

  const debouncedSearch = useDebounce(searchInput, 400);
  const debouncedSkills = useDebounce(skillsInput, 400);

  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || 'rating';
  const page = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    if (user?.savedFreelancers) {
      setSavedIds(new Set(user.savedFreelancers.map((f) => (typeof f === 'string' ? f : f._id))));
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
    if (debouncedSkills !== (searchParams.get('skills') || '')) {
      updateParams({ skills: debouncedSkills });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSkills]);

  useEffect(() => {
    let active = true;
    const fetchFreelancers = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {
          search: searchParams.get('search') || undefined,
          skills: searchParams.get('skills') || undefined,
          minRating: minRating || undefined,
          sort,
          page,
          limit: 12,
        };
        const { data } = await userService.getFreelancers(params);
        if (!active) return;
        setFreelancers(data.freelancers || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err) {
        if (active) setError(err.message || 'Failed to load freelancers.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchFreelancers();
    return () => {
      active = false;
    };
  }, [searchParams, minRating, sort, page]);

  const handleToggleSave = async (freelancerId) => {
    if (!isAuthenticated) {
      toast.error('Please log in to save freelancers.');
      return;
    }
    const wasSaved = savedIds.has(freelancerId);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (wasSaved) next.delete(freelancerId);
      else next.add(freelancerId);
      return next;
    });
    try {
      const { data } = await userService.saveFreelancer(freelancerId);
      toast.success(data.saved ? 'Freelancer saved.' : 'Removed from saved freelancers.');
    } catch (err) {
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.add(freelancerId);
        else next.delete(freelancerId);
        return next;
      });
      toast.error(err.message || 'Could not update saved freelancers.');
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setSkillsInput('');
    setSearchParams({});
  };

  const activeFilterCount = [skillsInput, minRating].filter(Boolean).length;

  const filtersContent = (
    <div className="space-y-7">
      <div>
        <label htmlFor="skills-filter" className="label">
          Skills
        </label>
        <input
          id="skills-filter"
          type="text"
          value={skillsInput}
          onChange={(e) => setSkillsInput(e.target.value)}
          placeholder="e.g. React, Figma, SEO"
          className="input !py-2.5 text-sm"
        />
        <p className="mt-1.5 text-xs text-muted">Separate multiple skills with commas.</p>
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-semibold text-text dark:text-white">Minimum Rating</h3>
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
            Find Talented Freelancers
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Browse verified professionals ready to help you get things done.
          </p>

          <div className="relative mt-5 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search freelancers by name or title..."
              aria-label="Search freelancers"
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
                {loading
                  ? 'Searching…'
                  : `${pagination.total} freelancer${pagination.total === 1 ? '' : 's'} found`}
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

                <select
                  value={sort}
                  onChange={(e) => updateParams({ sort: e.target.value }, { resetPage: false })}
                  aria-label="Sort freelancers"
                  className="input !w-auto !py-2 pr-8 text-sm"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-[40vh] items-center justify-center">
                <Spinner className="h-10 w-10" />
              </div>
            ) : error ? (
              <EmptyState
                icon={UserX}
                title="Something went wrong"
                description={error}
                action={
                  <button type="button" onClick={() => setSearchParams(new URLSearchParams(searchParams))} className="btn-primary">
                    Try again
                  </button>
                }
              />
            ) : freelancers.length === 0 ? (
              <EmptyState
                icon={UserX}
                title="No freelancers found"
                description="Try adjusting your search or filters."
                action={
                  <button type="button" onClick={clearFilters} className="btn-primary">
                    Clear filters
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {freelancers.map((freelancer) => (
                    <FreelancerCard
                      key={freelancer._id}
                      freelancer={freelancer}
                      isSaved={savedIds.has(freelancer._id)}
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
