import { Link } from 'react-router-dom';
import { Hexagon, Mail, MapPin } from 'lucide-react';
import { FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Browse Gigs', to: '/marketplace' },
      { label: 'Find Freelancers', to: '/freelancers' },
      { label: 'How it Works', to: '/how-it-works' },
      { label: 'Join WorkHive', to: '/register' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Marketplace', to: '/marketplace' },
      { label: 'For Freelancers', to: '/register' },
      { label: 'Contact', to: 'mailto:hello@workhive.com' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help Center', to: '/help' },
      { label: 'Trust & Safety', to: '/trust-safety' },
      { label: 'Terms of Service', to: '/terms' },
      { label: 'Privacy Policy', to: '/privacy' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Success Stories', to: '/#testimonials' },
      { label: 'Browse Talent', to: '/freelancers' },
      { label: 'Become a Seller', to: '/register' },
      { label: 'Login', to: '/login' },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: 'Facebook', icon: FaFacebookF, href: 'https://facebook.com' },
  { label: 'X', icon: FaXTwitter, href: 'https://x.com' },
  { label: 'Instagram', icon: FaInstagram, href: 'https://instagram.com' },
  { label: 'LinkedIn', icon: FaLinkedinIn, href: 'https://linkedin.com' },
  { label: 'GitHub', icon: FaGithub, href: 'https://github.com' },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white dark:border-slate-800 dark:bg-dark">
      <div className="container-app px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-6">
          <div className="col-span-2 sm:col-span-3 lg:col-span-2">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-primary/25">
                <Hexagon className="h-5 w-5" fill="currentColor" strokeWidth={1.5} />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-text dark:text-white">
                Work<span className="text-primary">Hive</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs font-display text-sm font-semibold text-muted">
              Connect. Hire. Grow.
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              The freelance marketplace where ambitious clients meet world-class talent to build
              great things together.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted transition hover:border-primary hover:bg-primary hover:text-white dark:border-slate-700"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="font-display text-sm font-semibold text-text dark:text-white">{column.title}</h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.to.startsWith('mailto:') ? (
                      <a href={link.to} className="text-sm text-muted transition hover:text-primary">
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.to}
                        className="text-sm text-muted transition hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 dark:border-slate-800 sm:flex-row">
          <p className="text-sm text-muted">&copy; 2026 WorkHive, Inc. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
            <a href="mailto:hello@workhive.com" className="flex items-center gap-1.5 hover:text-primary">
              <Mail className="h-3.5 w-3.5" />
              hello@workhive.com
            </a>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              Colombo, Sri Lanka
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
