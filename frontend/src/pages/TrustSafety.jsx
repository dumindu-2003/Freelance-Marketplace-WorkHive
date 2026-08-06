import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, Lock, MessageSquareWarning, ShieldCheck, Star } from 'lucide-react';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Secure checkout',
    description: 'Orders go through a protected payment flow so work and money stay aligned.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified profiles',
    description: 'Review ratings, completed orders, and portfolio proof before you hire.',
  },
  {
    icon: Star,
    title: 'Transparent reviews',
    description: 'Real client feedback helps the best freelancers rise and keeps quality high.',
  },
  {
    icon: Lock,
    title: 'Account protection',
    description: 'Passwords are encrypted and sensitive actions require authentication.',
  },
  {
    icon: MessageSquareWarning,
    title: 'Report issues early',
    description: 'Use order status tools and support channels if something feels wrong.',
  },
];

export default function TrustSafety() {
  return (
    <div className="bg-bg dark:bg-dark">
      <section className="border-b border-border dark:border-slate-800">
        <div className="container-app px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-secondary">Support</p>
            <h1 className="mt-4 font-display text-4xl font-bold text-text dark:text-white">
              Trust & Safety
            </h1>
            <p className="mt-4 text-muted">
              WorkHive is designed so clients and freelancers can collaborate with clarity, proof, and
              secure payments.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-app grid gap-5 px-4 sm:px-6 md:grid-cols-2 lg:px-8 xl:grid-cols-3">
          {PILLARS.map((item) => (
            <div key={item.title} className="card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
                <item.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold text-text dark:text-white">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="container-app mt-10 px-4 text-center sm:px-6 lg:px-8">
          <Link to="/help" className="btn-primary">
            Visit Help Center
          </Link>
        </div>
      </section>
    </div>
  );
}
