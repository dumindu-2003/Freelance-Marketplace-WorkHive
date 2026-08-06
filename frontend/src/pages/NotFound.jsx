import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-bg px-4 py-16 dark:bg-dark sm:px-6">
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative mx-auto max-w-lg text-center"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
          className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-secondary shadow-xl shadow-primary/20"
        >
          <Compass className="h-11 w-11 text-white" />
        </motion.div>

        <h1 className="font-display text-8xl font-extrabold leading-none text-text dark:text-white sm:text-9xl">
          4<span className="gradient-text">0</span>4
        </h1>

        <h2 className="mt-6 font-display text-2xl font-bold text-text dark:text-white sm:text-3xl">
          Looks like this page took a break
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted sm:text-base">
          The page you are looking for might have been moved, renamed, or never existed. Let&apos;s
          get you back on track.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/" className="btn-primary w-full px-6 py-3 sm:w-auto">
            <Home className="h-4.5 w-4.5" />
            Back to Home
          </Link>
          <Link to="/marketplace" className="btn-outline w-full px-6 py-3 sm:w-auto">
            <Search className="h-4.5 w-4.5" />
            Browse Marketplace
          </Link>
        </div>

        <button
          type="button"
          onClick={() => window.history.back()}
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Go back to previous page
        </button>
      </motion.div>
    </div>
  );
}
