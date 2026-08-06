import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Globe2, HeartHandshake, Sparkles, Target } from 'lucide-react';

const VALUES = [
  {
    icon: Target,
    title: 'Quality first',
    description: 'We help clients find proven freelancers and help sellers present work that wins trust.',
  },
  {
    icon: HeartHandshake,
    title: 'Fair collaboration',
    description: 'Clear packages, secure payments, and transparent order flow keep both sides protected.',
  },
  {
    icon: Globe2,
    title: 'Global opportunity',
    description: 'Talent and businesses connect across borders without the usual marketplace friction.',
  },
];

export default function About() {
  return (
    <div className="bg-bg dark:bg-dark">
      <section className="relative overflow-hidden border-b border-border dark:border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.14),_transparent_40%),radial-gradient(circle_at_bottom_right,_rgba(20,184,166,0.12),_transparent_35%)]" />
        <div className="container-app relative px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl text-center"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-secondary">About WorkHive</p>
            <h1 className="mt-4 font-display text-4xl font-bold text-text dark:text-white sm:text-5xl">
              Connect. Hire. Grow.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              WorkHive is a modern freelance marketplace built for ambitious clients and skilled
              freelancers. We make discovery, collaboration, and payment feel simple, secure, and
              premium.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {VALUES.map((item) => (
              <div key={item.title} className="card p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <item.icon className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-display text-xl font-semibold text-text dark:text-white">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-3xl border border-border bg-white p-8 dark:border-slate-800 dark:bg-slate-900 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Built for modern teams
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold text-text dark:text-white">
                  Ready to join the hive?
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Explore talent, launch a gig, or create your free account in minutes.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/marketplace" className="btn-primary">
                  Browse marketplace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/register" className="btn-outline">
                  Create account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
