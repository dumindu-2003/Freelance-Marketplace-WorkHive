import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Bell,
  Briefcase,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  CreditCard,
  FileText,
  Heart,
  Hexagon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PlusCircle,
  Search,
  Settings,
  ShoppingBag,
  Sun,
  Tag,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import { formatRelative } from '../../utils/format';
import cn from '../../utils/cn';

const NAV_ITEMS_BY_ROLE = {
  client: [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
    { label: 'Browse Gigs', to: '/marketplace', icon: Search },
    { label: 'Freelancers', to: '/freelancers', icon: Users },
    { label: 'Orders', to: '/dashboard/orders', icon: ShoppingBag },
    { label: 'Messages', to: '/dashboard/messages', icon: MessageSquare },
    { label: 'Wishlist', to: '/dashboard/wishlist', icon: Heart },
    { label: 'Payments', to: '/dashboard/payments', icon: CreditCard },
    { label: 'Settings', to: '/dashboard/settings', icon: Settings },
  ],
  freelancer: [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
    { label: 'My Gigs', to: '/dashboard/gigs', icon: Briefcase },
    { label: 'Create Gig', to: '/dashboard/gigs/create', icon: PlusCircle },
    { label: 'Orders', to: '/dashboard/orders', icon: ShoppingBag },
    { label: 'Messages', to: '/dashboard/messages', icon: MessageSquare },
    { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
    { label: 'Earnings', to: '/dashboard/payments', icon: Wallet },
    { label: 'Settings', to: '/dashboard/settings', icon: Settings },
  ],
  admin: [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
    { label: 'Users', to: '/dashboard/admin/users', icon: Users },
    { label: 'Gigs', to: '/dashboard/admin/gigs', icon: Briefcase },
    { label: 'Orders', to: '/dashboard/admin/orders', icon: ShoppingBag },
    { label: 'Payments', to: '/dashboard/admin/payments', icon: CreditCard },
    { label: 'Categories', to: '/dashboard/admin/categories', icon: Tag },
    { label: 'Reports', to: '/dashboard/admin/reports', icon: FileText },
  ],
};

function SidebarContent({ items, collapsed, onNavigate }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4" aria-label="Dashboard navigation">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          title={collapsed ? item.label : undefined}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              collapsed && 'justify-center px-2',
              isActive
                ? 'bg-primary text-white shadow-md shadow-primary/25'
                : 'text-slate-600 hover:bg-slate-100 hover:text-text dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            )
          }
        >
          <item.icon className="h-5 w-5 shrink-0" />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </NavLink>
      ))}
    </nav>
  );
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const items = NAV_ITEMS_BY_ROLE[user?.role] || NAV_ITEMS_BY_ROLE.client;
  const activeItem = [...items].sort((a, b) => b.to.length - a.to.length).find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
  );

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    navigate('/');
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await markRead(notification._id);
      } catch {
        // ignore
      }
    }
    setNotifOpen(false);
    if (notification.link) navigate(notification.link);
  };

  return (
    <div className="flex min-h-screen bg-bg dark:bg-dark">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-white transition-all duration-300 dark:border-slate-800 dark:bg-slate-900 lg:flex',
          collapsed ? 'w-20' : 'w-64'
        )}
      >
        <div className={cn('flex h-16 items-center gap-2 border-b border-border px-4 dark:border-slate-800', collapsed && 'justify-center px-2')}>
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-primary/25">
              <Hexagon className="h-5 w-5" fill="currentColor" strokeWidth={1.5} />
            </span>
            {!collapsed && (
              <span className="font-display text-lg font-bold tracking-tight text-text dark:text-white">
                Work<span className="text-primary">Hive</span>
              </span>
            )}
          </Link>
        </div>

        <SidebarContent items={items} collapsed={collapsed} />

        <div className="border-t border-border p-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-slate-100 hover:text-text dark:hover:bg-slate-800 dark:hover:text-white',
              collapsed && 'justify-center px-2'
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronsRight className="h-5 w-5" /> : <ChevronsLeft className="h-5 w-5" />}
            {!collapsed && 'Collapse'}
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-dark/50 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white shadow-2xl dark:bg-slate-900 lg:hidden"
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-4 dark:border-slate-800">
                <Link to="/" className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-primary/25">
                    <Hexagon className="h-5 w-5" fill="currentColor" strokeWidth={1.5} />
                  </span>
                  <span className="font-display text-lg font-bold tracking-tight text-text dark:text-white">
                    Work<span className="text-primary">Hive</span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl p-2 text-muted hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <SidebarContent items={items} collapsed={false} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-xl p-2 text-text hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-lg font-bold text-text dark:text-white">
              {activeItem?.label || 'Dashboard'}
            </h1>
          </div>

          <button
            type="button"
            onClick={toggleDarkMode}
            className="rounded-xl p-2.5 text-muted transition hover:bg-slate-100 hover:text-text dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative rounded-xl p-2.5 text-muted transition hover:bg-slate-100 hover:text-text dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
              aria-expanded={notifOpen}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full z-50 mt-3 w-80 overflow-hidden rounded-2xl border border-border bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between border-b border-border px-4 py-3 dark:border-slate-800">
                    <p className="font-display text-sm font-semibold text-text dark:text-white">Notifications</p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllRead()}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 8).map((notification) => (
                        <button
                          key={notification._id}
                          type="button"
                          onClick={() => handleNotificationClick(notification)}
                          className={cn(
                            'flex w-full flex-col items-start gap-0.5 border-b border-border/60 px-4 py-3 text-left transition last:border-b-0 hover:bg-slate-50 dark:border-slate-800/60 dark:hover:bg-slate-800/60',
                            !notification.isRead && 'bg-primary/5'
                          )}
                        >
                          <span className="flex w-full items-center gap-2">
                            {!notification.isRead && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
                            <span className="truncate text-sm font-semibold text-text dark:text-slate-100">
                              {notification.title}
                            </span>
                          </span>
                          <span className="line-clamp-2 text-xs text-muted">{notification.message}</span>
                          <span className="text-[11px] text-muted/80">{formatRelative(notification.createdAt)}</span>
                        </button>
                      ))
                    ) : (
                      <p className="px-4 py-8 text-center text-sm text-muted">You're all caught up.</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-xl p-1 pr-2 transition hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-expanded={profileOpen}
              aria-haspopup="true"
            >
              <img
                src={user?.avatar}
                alt=""
                className="h-8 w-8 rounded-full border border-border object-cover dark:border-slate-700"
              />
              <ChevronDown className={cn('hidden h-4 w-4 text-muted transition-transform sm:block', profileOpen && 'rotate-180')} />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-2xl border border-border bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-3 rounded-xl px-2 py-2">
                    <img
                      src={user?.avatar}
                      alt=""
                      className="h-10 w-10 rounded-full border border-border object-cover dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text dark:text-white">{user?.name}</p>
                      <p className="truncate text-xs capitalize text-muted">{user?.role}</p>
                    </div>
                  </div>
                  <div className="my-2 h-px bg-border dark:bg-slate-800" />
                  <Link
                    to="/dashboard/profile"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-text transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <User className="h-4 w-4 text-muted" />
                    Profile
                  </Link>
                  <Link
                    to="/dashboard/settings"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-text transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Settings className="h-4 w-4 text-muted" />
                    Settings
                  </Link>
                  <div className="my-2 h-px bg-border dark:bg-slate-800" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-danger transition hover:bg-danger/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
