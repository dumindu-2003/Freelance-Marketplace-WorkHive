import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Search,
  ArrowRight,
  UserPlus,
  BadgeCheck,
  Star,
  ChevronDown,
  Users,
  Briefcase,
  Globe2,
  MessageSquare,
  CheckCircle2,
  MapPin,
  Mail,
  Code2,
  Palette,
  PenTool,
  Megaphone,
  Camera,
  Music2,
  Smartphone,
  Video,
  FileText,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import api from '../services/api.js';
import { gigService } from '../services/gigService.js';
import { userService } from '../services/userService.js';
import StarRating from '../components/ui/StarRating.jsx';
import SafeImage from '../components/ui/SafeImage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { formatPrice } from '../utils/format.js';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=2400&q=80';

const CATEGORY_ICONS = {
  Briefcase,
  Code2,
  Palette,
  PenTool,
  Megaphone,
  Camera,
  Music2,
  Smartphone,
  Video,
  FileText,
  TrendingUp,
  Globe2,
};

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const STATS = [
  { icon: Users, value: '15,000+', label: 'Active Freelancers' },
  { icon: Briefcase, value: '28,000+', label: 'Projects Completed' },
  { icon: Globe2, value: '80+', label: 'Countries Served' },
  { icon: Star, value: '4.9/5', label: 'Average Client Rating' },
];

const STEPS = [
  {
    icon: Search,
    title: 'Post or Browse',
    description:
      'Tell us what you need in a few clicks, or explore thousands of ready-to-go gigs from vetted professionals.',
  },
  {
    icon: MessageSquare,
    title: 'Connect & Collaborate',
    description:
      'Chat directly with freelancers, compare proposals and portfolios, then choose the perfect match.',
  },
  {
    icon: CheckCircle2,
    title: 'Get It Done',
    description:
      'Track progress in real time, receive your deliverables, and release payment only when you are happy.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Amara Fernando',
    role: 'Founder, Loop Studio',
    avatar: 'https://i.pravatar.cc/150?img=32',
    rating: 5,
    quote:
      'WorkHive helped us find a product designer within two days. The quality of talent here is genuinely a level above other marketplaces.',
  },
  {
    name: 'Daniel Okafor',
    role: 'Full-Stack Developer',
    avatar: 'https://i.pravatar.cc/150?img=12',
    rating: 5,
    quote:
      'As a freelancer, WorkHive gave me consistent, well-paying clients from week one. The escrow payments make everything feel safe.',
  },
  {
    name: 'Priya Nathan',
    role: 'Marketing Lead, Nimbus',
    avatar: 'https://i.pravatar.cc/150?img=45',
    rating: 4.5,
    quote:
      'The whole process from posting a brief to onboarding a freelancer took less than an hour. Our go-to platform for every project now.',
  },
];

const FAQS = [
  {
    question: 'How does WorkHive work?',
    answer:
      'Post a project or browse gigs from our vetted freelancers, chat to align on scope and pricing, then hire with a few clicks. Funds are held securely in escrow until you approve the delivered work.',
  },
  {
    question: 'What fees does WorkHive charge?',
    answer:
      'Clients pay the price shown on each gig with no hidden markups. Freelancers keep the vast majority of every payment, with a small service fee that funds platform support, buyer protection, and payment processing.',
  },
  {
    question: 'Is my payment protected?',
    answer:
      'Yes. Every order is protected by our escrow system, funds are only released to the freelancer once you have reviewed and approved the final delivery.',
  },
  {
    question: 'How do I become a freelancer on WorkHive?',
    answer:
      'Create a free account, build your profile with skills and portfolio pieces, then publish your first gig. Our team reviews new gigs quickly so you can start earning fast.',
  },
  {
    question: 'Can I get a refund if I am not satisfied?',
    answer:
      'If a delivery does not meet the agreed requirements, you can request revisions or open a dispute. Our resolution team will help both sides reach a fair outcome.',
  },
];

function getAvatar(user) {
  if (user?.avatar && !user.avatar.includes('default-avatar')) return user.avatar;
  const name = encodeURIComponent(user?.name || 'WorkHive User');
  return `https://ui-avatars.com/api/?name=${name}&background=2563EB&color=fff&bold=true`;
}

function SectionHeading({ eyebrow, title, subtitle, center = true }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
      variants={fadeUp}
      className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-3 font-display text-3xl font-bold text-text dark:text-white sm:text-4xl">
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
    </motion.div>
  );
}

function GigCardInline({ gig }) {
  const image =
    gig.images?.[0] ||
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80';

  return (
    <Link
      to={`/gigs/${gig._id}`}
      className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="aspect-[4/3] overflow-hidden bg-slate-100">
        <SafeImage
          src={image}
          alt={gig.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2">
          <img
            src={getAvatar(gig.seller)}
            alt={gig.seller?.name}
            className="h-6 w-6 rounded-full object-cover"
          />
          <span className="truncate text-sm font-medium text-muted">{gig.seller?.name}</span>
          {gig.seller?.isVerified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-secondary" />}
        </div>
        <h3 className="mt-2 line-clamp-2 font-display text-base font-semibold leading-snug text-text dark:text-white">
          {gig.title}
        </h3>
        <div className="mt-2 flex items-center gap-1.5">
          <StarRating rating={gig.rating} />
          <span className="text-xs text-muted">({gig.reviewCount || 0})</span>
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-border pt-3 dark:border-slate-800">
          <span className="text-xs text-muted">Starting at</span>
          <span className="font-display text-lg font-bold text-primary">
            {formatPrice(gig.price)}
          </span>
        </div>
      </div>
    </Link>
  );
}

function FreelancerCardInline({ freelancer }) {
  return (
    <Link
      to={`/freelancers/${freelancer._id}`}
      className="card group flex flex-col items-center p-6 text-center transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative">
        <img
          src={getAvatar(freelancer)}
          alt={freelancer.name}
          className="h-20 w-20 rounded-2xl object-cover ring-4 ring-primary/10 transition group-hover:ring-primary/30"
        />
        {freelancer.isVerified && (
          <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-white ring-2 ring-white dark:ring-slate-900">
            <BadgeCheck className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-text dark:text-white">
        {freelancer.name}
      </h3>
      <p className="mt-0.5 line-clamp-1 text-sm text-muted">{freelancer.title || 'Freelancer'}</p>
      <div className="mt-2">
        <StarRating rating={freelancer.rating} />
      </div>
      {freelancer.location && (
        <p className="mt-2 flex items-center gap-1 text-xs text-muted">
          <MapPin className="h-3.5 w-3.5" />
          {freelancer.location}
        </p>
      )}
      <div className="mt-4 w-full border-t border-border pt-3 text-sm font-semibold text-primary dark:border-slate-800">
        {freelancer.hourlyRate ? `${formatPrice(freelancer.hourlyRate)}/hr` : 'Rate on request'}
      </div>
    </Link>
  );
}

function FaqItem({ item, isOpen, onToggle }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={isOpen}
      >
        <span className="font-display text-sm font-semibold text-text dark:text-white sm:text-base">
          {item.question}
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-muted transition-transform duration-300 ${
            isOpen ? 'rotate-180 text-primary' : ''
          }`}
        />
      </button>
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{item.answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState({ categories: true, gigs: true, freelancers: true });
  const [openFaq, setOpenFaq] = useState(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading((prev) => ({ ...prev, categories: false })));

    gigService
      .getFeatured()
      .then(({ data }) => setGigs(data.gigs || []))
      .catch(() => setGigs([]))
      .finally(() => setLoading((prev) => ({ ...prev, gigs: false })));

    userService
      .getFreelancers({ limit: 4, sort: 'rating' })
      .then(({ data }) => setFreelancers(data.freelancers || []))
      .catch(() => setFreelancers([]))
      .finally(() => setLoading((prev) => ({ ...prev, freelancers: false })));
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/marketplace?search=${encodeURIComponent(query)}` : '/marketplace');
  };

  const handleNewsletter = (event) => {
    event.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    setEmail('');
    toast.success('You are subscribed! Watch your inbox for great opportunities.');
  };

  return (
    <div className="overflow-x-clip">
      {/* HERO - full bleed */}
      <section className="relative isolate flex min-h-[100svh] w-full items-center justify-center overflow-hidden">
        <motion.div
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 9, ease: 'easeOut' }}
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-dark/85 via-dark/65 to-bg" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-primary/50 via-transparent to-secondary/40 mix-blend-multiply" />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="container-app relative px-4 py-32 text-center sm:px-6 lg:px-8"
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/90 backdrop-blur-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            The freelance marketplace built for growth
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="mt-6 font-display text-6xl font-extrabold leading-none tracking-tight text-white sm:text-7xl lg:text-8xl"
          >
            Work<span className="text-accent">Hive</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-5 font-display text-2xl font-semibold text-white sm:text-3xl"
          >
            Connect. Hire. Grow.
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
          >
            The trusted marketplace where ambitious businesses meet world-class freelance talent
            to launch, build, and scale faster.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link
              to="/marketplace"
              className="btn-primary w-full px-7 py-3.5 text-base shadow-xl shadow-primary/30 sm:w-auto"
            >
              Find Talent
              <ArrowRight className="h-4.5 w-4.5" />
            </Link>
            <Link
              to="/register"
              className="btn w-full border border-white/40 bg-white/10 px-7 py-3.5 text-base text-white backdrop-blur-sm hover:bg-white/20 sm:w-auto"
            >
              <UserPlus className="h-4.5 w-4.5" />
              Become a Freelancer
            </Link>
          </motion.div>

          <motion.form
            variants={fadeUp}
            onSubmit={handleSearch}
            className="mx-auto mt-12 flex max-w-xl items-center gap-2 rounded-2xl bg-white p-2 shadow-2xl"
          >
            <Search className="ml-3 h-5 w-5 shrink-0 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Try 'logo design' or 'React developer'"
              className="w-full bg-transparent px-1 py-2.5 text-sm text-text outline-none placeholder:text-muted"
            />
            <button type="submit" className="btn-primary shrink-0 px-5 py-2.5">
              Search
            </button>
          </motion.form>
        </motion.div>

        <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-white/70 sm:flex">
          <span className="text-[11px] uppercase tracking-widest">Scroll</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="section-padding">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Explore"
            title="Popular Categories"
            subtitle="Discover talent across every discipline your business needs, from design to development to marketing."
          />

          {loading.categories ? (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="mt-10">
              <EmptyState icon={Briefcase} title="Categories coming soon" description="We are curating the best categories for you." />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {categories.slice(0, 12).map((category, index) => {
                const Icon = CATEGORY_ICONS[category.icon] || Briefcase;
                return (
                  <motion.div
                    key={category._id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.4 }}
                    variants={fadeUp}
                    transition={{ delay: (index % 6) * 0.05 }}
                  >
                    <Link
                      to={`/marketplace?category=${category._id}`}
                      className="card group flex flex-col items-center gap-3 p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                        <Icon className="h-7 w-7" />
                      </span>
                      <span className="font-display text-sm font-semibold text-text dark:text-white">
                        {category.name}
                      </span>
                      <span className="text-xs text-muted">{category.gigCount || 0} gigs</span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FEATURED FREELANCERS */}
      <section className="section-padding bg-white dark:bg-slate-900/40">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <SectionHeading
              center={false}
              eyebrow="Top Rated"
              title="Featured Freelancers"
              subtitle="Meet a handful of the exceptional professionals ready to bring your project to life."
            />
            <Link
              to="/freelancers"
              className="btn-outline shrink-0 whitespace-nowrap"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading.freelancers ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : freelancers.length === 0 ? (
            <div className="mt-10">
              <EmptyState icon={Users} title="No freelancers yet" description="Check back soon, our community is growing fast." />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {freelancers.map((freelancer, index) => (
                <motion.div
                  key={freelancer._id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                  variants={fadeUp}
                  transition={{ delay: index * 0.08 }}
                >
                  <FreelancerCardInline freelancer={freelancer} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FEATURED GIGS */}
      <section className="section-padding">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <SectionHeading
              center={false}
              eyebrow="Hand Picked"
              title="Featured Gigs"
              subtitle="High-quality services from our most trusted sellers, ready to deliver right away."
            />
            <Link to="/marketplace" className="btn-outline shrink-0 whitespace-nowrap">
              Browse Marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading.gigs ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
              ))}
            </div>
          ) : gigs.length === 0 ? (
            <div className="mt-10">
              <EmptyState icon={Briefcase} title="No featured gigs yet" description="Our top freelancers are preparing something great." />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {gigs.map((gig, index) => (
                <motion.div
                  key={gig._id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                  variants={fadeUp}
                  transition={{ delay: index * 0.08 }}
                >
                  <GigCardInline gig={gig} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* STATISTICS */}
      <section className="relative overflow-hidden bg-dark py-16 sm:py-20">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/30 via-dark to-secondary/20" />
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {STATS.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.4 }}
                variants={fadeUp}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-accent">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-white/70">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="section-padding scroll-mt-24">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Simple Process"
            title="How WorkHive Works"
            subtitle="From idea to impact in three straightforward steps."
          />

          <div className="relative mt-14 grid grid-cols-1 gap-10 md:grid-cols-3">
            <div className="absolute top-8 left-0 hidden h-px w-full bg-gradient-to-r from-transparent via-border to-transparent md:block" />
            {STEPS.map((step, index) => (
              <motion.div
                key={step.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.4 }}
                variants={fadeUp}
                transition={{ delay: index * 0.12 }}
                className="relative flex flex-col items-center text-center"
              >
                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30">
                  <step.icon className="h-8 w-8" />
                </div>
                <span className="mt-4 font-display text-xs font-bold uppercase tracking-widest text-secondary">
                  Step {index + 1}
                </span>
                <h3 className="mt-2 font-display text-xl font-bold text-text dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="section-padding scroll-mt-24 bg-white dark:bg-slate-900/40">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Testimonials"
            title="Loved by Clients & Freelancers"
            subtitle="Thousands of businesses and professionals grow together on WorkHive every day."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={fadeUp}
                transition={{ delay: index * 0.1 }}
                className="card flex h-full flex-col p-6"
              >
                <StarRating rating={testimonial.rating} showValue={false} />
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-border pt-4 dark:border-slate-800">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-display text-sm font-semibold text-text dark:text-white">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-muted">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section-padding scroll-mt-24">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="FAQ"
            title="Frequently Asked Questions"
            subtitle="Everything you need to know before you get started."
          />

          <div className="mx-auto mt-10 flex max-w-2xl flex-col gap-4">
            {FAQS.map((item, index) => (
              <FaqItem
                key={item.question}
                item={item}
                isOpen={openFaq === index}
                onToggle={() => setOpenFaq(openFaq === index ? -1 : index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="section-padding pt-0">
        <div className="container-app px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={fadeUp}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-secondary px-6 py-14 text-center sm:px-16"
          >
            <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
            <Mail className="mx-auto h-10 w-10 text-white" />
            <h2 className="mt-4 font-display text-3xl font-bold text-white">
              Stay Ahead of the Curve
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-white/85">
              Get curated gigs, freelancer spotlights, and marketplace tips delivered straight to
              your inbox. No spam, ever.
            </p>

            {subscribed ? (
              <div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-2 rounded-2xl bg-white/15 px-5 py-3.5 text-sm font-semibold text-white">
                <CheckCircle2 className="h-5 w-5 text-accent" />
                Thanks for subscribing!
              </div>
            ) : (
              <form
                onSubmit={handleNewsletter}
                className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-text outline-none ring-2 ring-transparent placeholder:text-muted focus:ring-white"
                />
                <button
                  type="submit"
                  className="btn shrink-0 bg-dark px-6 py-3 text-white hover:bg-slate-900"
                >
                  Subscribe
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
