import { useEffect, useState } from 'react';
import { AlertTriangle, BadgeCheck, Search, ShieldOff, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../../services/adminService';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import useDebounce from '../../../hooks/useDebounce';
import { formatDate } from '../../../utils/format';
import cn from '../../../utils/cn';

const ROLE_TABS = [
  { value: '', label: 'All' },
  { value: 'client', label: 'Clients' },
  { value: 'freelancer', label: 'Freelancers' },
];

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState('');

  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    setPage(1);
  }, [role, debouncedSearch]);

  useEffect(() => {
    let active = true;
    const fetchUsers = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await adminService.users({ role: role || undefined, search: debouncedSearch || undefined, page, limit: 12 });
        if (!active) return;
        setUsers(data.users || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err) {
        if (active) setError(err.message || 'Failed to load users.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchUsers();
    return () => {
      active = false;
    };
  }, [role, debouncedSearch, page]);

  const toggleActive = async (userItem) => {
    setUpdatingId(userItem._id);
    try {
      const { data } = await adminService.updateUser(userItem._id, { isActive: !userItem.isActive });
      setUsers((prev) => prev.map((u) => (u._id === userItem._id ? data.user : u)));
      toast.success(data.user.isActive ? 'Account activated.' : 'Account deactivated.');
    } catch (err) {
      toast.error(err.message || 'Could not update this user.');
    } finally {
      setUpdatingId('');
    }
  };

  const toggleVerified = async (userItem) => {
    setUpdatingId(userItem._id);
    try {
      const { data } = await adminService.updateUser(userItem._id, { isVerified: !userItem.isVerified });
      setUsers((prev) => prev.map((u) => (u._id === userItem._id ? data.user : u)));
      toast.success(data.user.isVerified ? 'User verified.' : 'Verification removed.');
    } catch (err) {
      toast.error(err.message || 'Could not update this user.');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-text dark:text-white">Users</h1>
          <p className="mt-1 text-sm text-muted">{pagination.total} registered members on WorkHive.</p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="input !py-2.5 pl-10 text-sm"
          />
        </div>
      </div>

      <div className="flex gap-2">
        {ROLE_TABS.map((tab) => (
          <button
            key={tab.value || 'all'}
            type="button"
            onClick={() => setRole(tab.value)}
            className={cn(
              'rounded-xl border px-4 py-2 text-sm font-semibold transition',
              role === tab.value
                ? 'border-primary bg-primary text-white shadow-sm shadow-primary/25'
                : 'border-border bg-white text-muted hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner className="h-10 w-10" />
        </div>
      ) : error ? (
        <EmptyState icon={AlertTriangle} title="Something went wrong" description={error} />
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try adjusting your search or filters." />
      ) : (
        <>
          <div className="card overflow-hidden !p-0">
            <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1.4fr] gap-4 border-b border-border bg-slate-50 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-muted dark:border-slate-800 dark:bg-slate-800/40 sm:grid">
              <span>User</span>
              <span>Role</span>
              <span>Joined</span>
              <span>Status</span>
              <span className="text-right">Actions</span>
            </div>
            <div className="divide-y divide-border dark:divide-slate-800">
              {users.map((userItem) => (
                <div
                  key={userItem._id}
                  className="grid grid-cols-1 gap-3 px-6 py-4 sm:grid-cols-[2fr_1fr_1fr_1fr_1.4fr] sm:items-center sm:gap-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={userItem.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full border border-border object-cover dark:border-slate-700" />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-text dark:text-white">
                        {userItem.name}
                        {userItem.isVerified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" />}
                      </p>
                      <p className="truncate text-xs text-muted">{userItem.email}</p>
                    </div>
                  </div>
                  <span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold capitalize text-muted dark:bg-slate-800">
                    {userItem.role}
                  </span>
                  <span className="text-sm text-muted">{formatDate(userItem.createdAt)}</span>
                  <span
                    className={cn(
                      'w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold',
                      userItem.isActive ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                    )}
                  >
                    {userItem.isActive ? 'Active' : 'Deactivated'}
                  </span>
                  <div className="flex items-center justify-start gap-2 sm:justify-end">
                    <button
                      type="button"
                      onClick={() => toggleVerified(userItem)}
                      disabled={updatingId === userItem._id}
                      className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-text transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200"
                    >
                      {userItem.isVerified ? 'Unverify' : 'Verify'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(userItem)}
                      disabled={updatingId === userItem._id}
                      className={cn(
                        'flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
                        userItem.isActive
                          ? 'border-danger/30 text-danger hover:bg-danger/10'
                          : 'border-success/30 text-success hover:bg-success/10'
                      )}
                    >
                      <ShieldOff className="h-3.5 w-3.5" />
                      {userItem.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
