import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  CreditCard,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

const CLIENT_STEPS = [
  {
    icon: Search,
    title: 'Browse or post your need',
    description:
      'Explore ready-made gigs by category, or describe what you need and shortlist freelancers that match your budget and timeline.',
  },
  {
    icon: MessageSquare,
    title: 'Chat and hire with confidence',
    description:
      'Message sellers, review portfolios and ratings, then place an order with clear packages, delivery times, and revisions.',
  },
  {
    icon: CreditCard,
    title: 'Pay securely and track progress',
    description:
      'Checkout through Stripe (or demo checkout in development). Follow order status, request revisions, and release payment when satisfied.',
  },
  {
    icon: CheckCircle2,
    title: 'Receive delivery and leave a review',
    description:
      'Approve the final work, complete the order, and share feedback so great freelancers keep rising to the top.',
  },
];

const FREELANCER_STEPS = [
  {
    icon: Users,
    title: 'Create your professional profile',
    description:
      'Add skills, portfolio pieces, languages, and rates so clients can quickly see why you are the right hire.',
  },
  {
    icon: Briefcase,
    title: 'Publish high-converting gigs',
    description:
      'Offer clear basic, standard, and premium packages with delivery times, features, and gallery images that sell your service.',
  },
  {
    icon: MessageSquare,
    title: 'Win orders and collaborate',
    description:
      'Respond fast in chat, clarify requirements, and keep clients updated while you deliver great work on time.',
  },
  {
    icon: Sparkles,
    title: 'Get paid and grow your ranking',
    description:
      'Earn from completed orders, collect 5-star reviews, and unlock more visibility across the WorkHive marketplace.',
  },
];

const GUARANTEES = [
  {
    icon: ShieldCheck,
    title: 'Secure payments',
    description: 'Orders move through a protected checkout flow so both sides stay covered.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified talent',
    description: 'Browse ratings, completed orders, and portfolios before you hire.',
  },
  {
    icon: MessageSquare,
    title: 'Real-time messaging',
    description: 'Keep every conversation, file, and update in one place from start to finish.',
  },
];

export default function HowItWorks() {
  return (
    <div className="bg-bg dark:bg-dark">
      <section className="relative overflow-hidden border-b border-border dark:border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(37,99,235,0.12),_transparent_45%),radial-gradient(circle_at_bottom_left,_rgba(20,184,166,0.12),_transparent_40%)]" />
        <div className="container-app relative px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mx-auto max-w-3xl text-center"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-secondary">
              How it works
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold text-text dark:text-white sm:text-5xl">
              From idea to delivery on WorkHive
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              Whether you are hiring talent or selling your skills, WorkHive keeps discovery,
              collaboration, and payment simple — so you can focus on great work.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/marketplace" className="btn-primary">
                Browse gigs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register" className="btn-outline">
                Create free account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-text dark:text-white">
              For clients
            </h2>
            <p className="mt-2 text-muted">
              Hire freelancers in four clear steps without the usual marketplace chaos.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {CLIENT_STEPS.map((step, index) => (
              <motion.div
                key={step.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={fadeUp}
                transition={{ delay: index * 0.05 }}
                className="card p-6"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <step.icon className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                      Step {index + 1}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-text dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-white dark:bg-slate-900/40">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-text dark:text-white">
              For freelancers
            </h2>
            <p className="mt-2 text-muted">
              Build your brand, win orders, and grow recurring income on one platform.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {FREELANCER_STEPS.map((step, index) => (
              <motion.div
                key={step.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={fadeUp}
                transition={{ delay: index * 0.05 }}
                className="card p-6"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
                    <step.icon className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">
                      Step {index + 1}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-text dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-bold text-text dark:text-white">
              Built for trust
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-muted">
              WorkHive combines marketplace discovery with secure order flow and live communication.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {GUARANTEES.map((item, index) => (
              <motion.div
                key={item.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={fadeUp}
                transition={{ delay: index * 0.08 }}
                className="card p-6 text-center"
              >
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <item.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-text dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-muted">{item.description}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-14 rounded-3xl bg-gradient-to-r from-primary to-secondary px-6 py-10 text-center text-white sm:px-10">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Ready to connect, hire, and grow?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/90 sm:text-base">
              Join WorkHive today — find talent for your next project or start selling your skills.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-slate-100"
              >
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/freelancers"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Explore freelancers
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
