import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  Briefcase,
  ChevronDown,
  Compass,
  FileText,
  Handshake,
  Hexagon,
  LayoutDashboard,
  LifeBuoy,
  LogIn,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import api from '../../services/api';
import { formatRelative } from '../../utils/format';
import cn from '../../utils/cn';

const MENU_COLUMNS = [
  {
    title: 'Product',
    accent: 'from-primary/15 to-primary/5 text-primary',
    links: [
      { label: 'Browse Gigs', to: '/marketplace', icon: Briefcase, description: 'Find services ready to order' },
      { label: 'Find Freelancers', to: '/freelancers', icon: Users, description: 'Hire top-rated talent' },
      { label: 'How it Works', to: '/how-it-works', icon: Compass, description: 'See the full WorkHive flow' },
      { label: 'Join WorkHive', to: '/register', icon: UserPlus, description: 'Create your free account' },
    ],
  },
  {
    title: 'Company',
    accent: 'from-secondary/15 to-secondary/5 text-secondary',
    links: [
      { label: 'About Us', to: '/about', icon: Sparkles, description: 'Our mission and values' },
      { label: 'Marketplace', to: '/marketplace', icon: ShoppingBag, description: 'Explore the full catalog' },
      { label: 'For Freelancers', to: '/register', icon: Handshake, description: 'Start selling your skills' },
      { label: 'Contact', to: 'mailto:hello@workhive.com', icon: Mail, description: 'hello@workhive.com' },
    ],
  },
  {
    title: 'Support',
    accent: 'from-accent/15 to-accent/5 text-accent',
    links: [
      { label: 'Help Center', to: '/help', icon: LifeBuoy, description: 'Guides and common answers' },
      { label: 'Trust & Safety', to: '/trust-safety', icon: ShieldCheck, description: 'How we keep you protected' },
      { label: 'Terms of Service', to: '/terms', icon: FileText, description: 'Platform rules and policies' },
      { label: 'Privacy Policy', to: '/privacy', icon: BadgeCheck, description: 'How we handle your data' },
    ],
  },
  {
    title: 'Resources',
    accent: 'from-success/15 to-success/5 text-success',
    links: [
      { label: 'Success Stories', to: '/#testimonials', icon: Sparkles, description: 'What our community says' },
      { label: 'Browse Talent', to: '/freelancers', icon: Users, description: 'Discover verified freelancers' },
      { label: 'Become a Seller', to: '/register', icon: Briefcase, description: 'Launch your first gig' },
      { label: 'Login', to: '/login', icon: LogIn, description: 'Access your dashboard' },
    ],
  },
];

const QUICK_LINKS = [
  { label: 'Freelancers', to: '/freelancers' },
  { label: 'How it Works', to: '/how-it-works' },
];

const PROFILE_LINKS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Settings', to: '/dashboard/settings', icon: User },
  { label: 'Messages', to: '/dashboard/messages', icon: MessageSquare },
  { label: 'Orders', to: '/dashboard/orders', icon: ShoppingBag },
];

function CategoryIcon({ name, className }) {
  const Icon = Icons[name] || Icons.Briefcase;
  return <Icon className={className} />;
}

function MenuLink({ link, onNavigate }) {
  const Icon = link.icon;
  const className =
    'group flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/80';

  const content = (
    <>
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-text group-hover:text-primary dark:text-slate-100">
          {link.label}
        </span>
        <span className="mt-0.5 block text-xs text-muted">{link.description}</span>
      </span>
    </>
  );

  if (link.to.startsWith('mailto:')) {
    return (
      <a href={link.to} className={className} onClick={onNavigate}>
        {content}
      </a>
    );
  }

  return (
    <Link to={link.to} className={className} onClick={onNavigate}>
      {content}
    </Link>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [openMobileSection, setOpenMobileSection] = useState('Product');

  const exploreRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const { user, isAuthenticated, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    setMobileOpen(false);
    setExploreOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exploreRef.current && !exploreRef.current.contains(event.target)) {
        setExploreOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/marketplace?search=${encodeURIComponent(trimmed)}` : '/marketplace');
  };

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

  const closeExplore = () => setExploreOpen(false);
  const isTransparent = !scrolled && location.pathname === '/';

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        isTransparent
          ? 'border-b border-transparent bg-transparent'
          : 'glass border-b border-border shadow-sm dark:border-slate-800'
      )}
    >
      <nav
        className="container-app flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-primary/25">
            <Hexagon className="h-5 w-5" fill="currentColor" strokeWidth={1.5} />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-text dark:text-white">
            Work<span className="text-primary">Hive</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          <div className="relative" ref={exploreRef}>
            <button
              type="button"
              onClick={() => setExploreOpen((prev) => !prev)}
              className={cn(
                'flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold transition hover:bg-slate-100 hover:text-primary dark:text-slate-200 dark:hover:bg-slate-800',
                exploreOpen ? 'bg-primary/10 text-primary' : 'text-text'
              )}
              aria-expanded={exploreOpen}
              aria-haspopup="true"
            >
              Explore
              <ChevronDown className={cn('h-4 w-4 transition-transform', exploreOpen && 'rotate-180')} />
            </button>

            <AnimatePresence>
              {exploreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="absolute left-0 top-full z-50 mt-3 w-[min(92vw,72rem)] overflow-hidden rounded-3xl border border-border bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="grid lg:grid-cols-[240px_1fr]">
                    <div className="bg-gradient-to-b from-primary to-secondary p-6 text-white">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
                        Discover
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-bold leading-tight">
                        Everything in WorkHive
                      </h3>
                      <p className="mt-3 text-sm text-white/85">
                        Browse services, hire talent, and grow with secure orders and real-time chat.
                      </p>
                      <div className="mt-6 space-y-2">
                        <Link
                          to="/marketplace"
                          onClick={closeExplore}
                          className="flex items-center justify-between rounded-xl bg-white/15 px-3 py-2.5 text-sm font-semibold backdrop-blur transition hover:bg-white/25"
                        >
                          Browse Gigs
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                          to="/freelancers"
                          onClick={closeExplore}
                          className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2.5 text-sm font-semibold backdrop-blur transition hover:bg-white/20"
                        >
                          Find Freelancers
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                          to="/how-it-works"
                          onClick={closeExplore}
                          className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2.5 text-sm font-semibold backdrop-blur transition hover:bg-white/20"
                        >
                          How it Works
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                        {MENU_COLUMNS.map((column) => (
                          <div key={column.title}>
                            <div
                              className={cn(
                                'mb-3 inline-flex rounded-full bg-gradient-to-r px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider',
                                column.accent
                              )}
                            >
                              {column.title}
                            </div>
                            <div className="space-y-1">
                              {column.links.map((link) => (
                                <MenuLink key={`${column.title}-${link.label}`} link={link} onNavigate={closeExplore} />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 border-t border-border pt-4 dark:border-slate-800">
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                            Popular categories
                          </p>
                          <Link
                            to="/marketplace"
                            onClick={closeExplore}
                            className="text-xs font-semibold text-primary hover:underline"
                          >
                            View all
                          </Link>
                        </div>
                        {categories.length > 0 ? (
                          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                            {categories.slice(0, 8).map((category) => (
                              <Link
                                key={category._id || category.slug}
                                to={`/marketplace?category=${category._id}`}
                                onClick={closeExplore}
                                className="flex items-center gap-2.5 rounded-xl border border-border/70 px-3 py-2.5 text-sm font-medium text-text transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary dark:border-slate-700 dark:text-slate-200"
                              >
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                  <CategoryIcon name={category.icon} className="h-4 w-4" />
                                </span>
                                <span className="truncate">{category.name}</span>
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <p className="py-4 text-center text-sm text-muted">Categories loading...</p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {QUICK_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'rounded-xl px-3 py-2 text-sm font-semibold transition hover:bg-slate-100 hover:text-primary dark:hover:bg-slate-800',
                  isActive ? 'text-primary' : 'text-text dark:text-slate-200'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <form onSubmit={handleSearch} className="relative hidden max-w-sm flex-1 md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search services..."
            aria-label="Search services"
            className="input !py-2.5 pl-10"
          />
        </form>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleDarkMode}
            className="rounded-xl p-2.5 text-muted transition hover:bg-slate-100 hover:text-text dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {isAuthenticated ? (
            <>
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
                        <p className="font-display text-sm font-semibold text-text dark:text-white">
                          Notifications
                        </p>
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
                                {!notification.isRead && (
                                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                )}
                                <span className="truncate text-sm font-semibold text-text dark:text-slate-100">
                                  {notification.title}
                                </span>
                              </span>
                              <span className="line-clamp-2 text-xs text-muted">{notification.message}</span>
                              <span className="text-[11px] text-muted/80">
                                {formatRelative(notification.createdAt)}
                              </span>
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
                  <ChevronDown
                    className={cn(
                      'hidden h-4 w-4 text-muted transition-transform sm:block',
                      profileOpen && 'rotate-180'
                    )}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-2xl border border-border bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex items-center gap-3 rounded-xl px-2 py-2">
                        <img
                          src={user?.avatar}
                          alt=""
                          className="h-10 w-10 rounded-full border border-border object-cover dark:border-slate-700"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-text dark:text-white">
                            {user?.name}
                          </p>
                          <p className="truncate text-xs capitalize text-muted">{user?.role}</p>
                        </div>
                      </div>
                      <div className="my-2 h-px bg-border dark:bg-slate-800" />
                      {PROFILE_LINKS.map((link) => (
                        <Link
                          key={link.to}
                          to={link.to}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-text transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <link.icon className="h-4 w-4 text-muted" />
                          {link.label}
                        </Link>
                      ))}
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
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-ghost">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Join
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl p-2.5 text-text transition hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800 lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-border bg-white dark:border-slate-800 dark:bg-dark lg:hidden"
          >
            <div className="container-app flex max-h-[80vh] flex-col gap-1 overflow-y-auto px-4 py-4">
              <form onSubmit={handleSearch} className="relative mb-2">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search services..."
                  aria-label="Search services"
                  className="input !py-2.5 pl-10"
                />
              </form>

              {QUICK_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-3 py-3 text-sm font-semibold',
                      isActive ? 'bg-primary/10 text-primary' : 'text-text dark:text-slate-200'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              <div className="my-2 h-px bg-border dark:bg-slate-800" />

              {MENU_COLUMNS.map((column) => (
                <div key={column.title} className="rounded-2xl border border-border dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMobileSection((prev) => (prev === column.title ? '' : column.title))
                    }
                    className="flex w-full items-center justify-between px-3 py-3 text-left text-sm font-semibold text-text dark:text-slate-100"
                  >
                    {column.title}
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 text-muted transition-transform',
                        openMobileSection === column.title && 'rotate-180'
                      )}
                    />
                  </button>
                  {openMobileSection === column.title && (
                    <div className="space-y-1 border-t border-border px-2 py-2 dark:border-slate-800">
                      {column.links.map((link) => (
                        <MenuLink
                          key={`${column.title}-${link.label}`}
                          link={link}
                          onNavigate={() => setMobileOpen(false)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div className="my-2 h-px bg-border dark:bg-slate-800" />

              {isAuthenticated ? (
                <>
                  {PROFILE_LINKS.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-text dark:text-slate-200"
                    >
                      <link.icon className="h-4 w-4 text-muted" />
                      {link.label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-danger"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2 px-1 pt-2">
                  <Link to="/login" className="btn-outline flex-1">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary flex-1">
                    Join
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
