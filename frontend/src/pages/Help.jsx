import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CreditCard,
  LifeBuoy,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  UserRound,
} from 'lucide-react';

const TOPICS = [
  {
    icon: UserRound,
    title: 'Account & profile',
    description: 'Create your account, update skills, portfolio, and profile settings from the dashboard.',
    to: '/dashboard/settings',
  },
  {
    icon: ShoppingBag,
    title: 'Orders & delivery',
    description: 'Track order status, submit deliveries, request revisions, and complete projects safely.',
    to: '/dashboard/orders',
  },
  {
    icon: CreditCard,
    title: 'Payments',
    description: 'Checkout through Stripe or demo mode, then review invoices and payment history anytime.',
    to: '/dashboard/payments',
  },
  {
    icon: MessageSquare,
    title: 'Messaging',
    description: 'Chat with clients or freelancers in real time with typing indicators and unread counts.',
    to: '/dashboard/messages',
  },
  {
    icon: ShieldCheck,
    title: 'Trust & safety',
    description: 'Use verified profiles, ratings, and secure order flow to hire and sell with confidence.',
    to: '/trust-safety',
  },
  {
    icon: LifeBuoy,
    title: 'Still need help?',
    description: 'Email our team and we will get back to you as soon as possible.',
    to: 'mailto:hello@workhive.com',
  },
];

export default function Help() {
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
              Help Center
            </h1>
            <p className="mt-4 text-muted">
              Quick answers for the most common WorkHive questions about hiring, selling, and getting paid.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-app grid gap-5 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
          {TOPICS.map((topic) => {
            const isMail = topic.to.startsWith('mailto:');
            const Comp = isMail ? 'a' : Link;
            const props = isMail ? { href: topic.to } : { to: topic.to };

            return (
              <Comp
                key={topic.title}
                {...props}
                className="card group block p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <topic.icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-display text-lg font-semibold text-text group-hover:text-primary dark:text-white">
                  {topic.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{topic.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Open
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </span>
              </Comp>
            );
          })}
        </div>
      </section>
    </div>
  );
}
