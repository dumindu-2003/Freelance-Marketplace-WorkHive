import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  Briefcase,
  UserRound,
  CheckCircle2,
  Rocket,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const HIGHLIGHTS = [
  { icon: Rocket, text: 'Launch your first project or gig in minutes' },
  { icon: Wallet, text: 'Get paid safely with escrow-backed orders' },
  { icon: CheckCircle2, text: 'Free to join, no hidden setup fees' },
];

const ROLES = [
  {
    value: 'client',
    label: "I'm hiring",
    description: 'Post projects and hire top freelance talent',
    icon: UserRound,
  },
  {
    value: 'freelancer',
    label: "I'm freelancing",
    description: 'Offer your skills and get hired for gigs',
    icon: Briefcase,
  },
];

export default function Register() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [role, setRole] = useState('client');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ defaultValues: { name: '', email: '', password: '', confirmPassword: '' } });

  const password = watch('password');

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
        role,
      });
      toast.success('Account created! Welcome to WorkHive.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(error.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-secondary via-primary to-primary lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <Link to="/" className="font-display text-3xl font-extrabold text-white">
            Work<span className="text-accent">Hive</span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
          className="max-w-md"
        >
          <h2 className="font-display text-4xl font-bold leading-tight text-white">
            Join the hive that gets work done.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/85">
            Create your free account and start connecting with clients or freelancers ready to
            help you grow.
          </p>

          <div className="mt-10 flex flex-col gap-4">
            {HIGHLIGHTS.map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-white/90">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <item.icon className="h-4.5 w-4.5" />
                </span>
                <span className="text-sm">{item.text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <p className="text-xs text-white/60">© {new Date().getFullYear()} WorkHive. All rights reserved.</p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col justify-center bg-bg px-6 py-12 dark:bg-dark sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex font-display text-2xl font-extrabold text-text dark:text-white lg:hidden">
            Work<span className="text-primary">Hive</span>
          </Link>

          <h1 className="font-display text-3xl font-bold text-text dark:text-white">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>

          <div className="mt-7">
            <span className="label">I want to</span>
            <div className="grid grid-cols-2 gap-3">
              {ROLES.map((option) => {
                const active = role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRole(option.value)}
                    className={`flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition ${
                      active
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-border bg-white hover:border-primary/40 dark:border-slate-700 dark:bg-slate-900'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        active ? 'bg-primary text-white' : 'bg-slate-100 text-muted dark:bg-slate-800'
                      }`}
                    >
                      <option.icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="font-display text-sm font-semibold text-text dark:text-white">
                      {option.label}
                    </span>
                    <span className="text-xs leading-snug text-muted">{option.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
            <div>
              <label htmlFor="name" className="label">
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  className="input pl-11"
                  {...register('name', {
                    required: 'Name is required',
                    minLength: { value: 2, message: 'Name must be at least 2 characters' },
                  })}
                />
              </div>
              {errors.name && <p className="mt-1.5 text-xs font-medium text-danger">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="input pl-11"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
                  })}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs font-medium text-danger">{errors.email.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="label">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className="input pl-11 pr-11"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'At least 6 characters' },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-text dark:hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs font-medium text-danger">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="label">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
                  <input
                    id="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className="input pl-11 pr-11"
                    {...register('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (value) => value === password || 'Passwords do not match',
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-text dark:hover:text-white"
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1.5 text-xs font-medium text-danger">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-base">
              {submitting ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-4.5 w-4.5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted">
            By creating an account, you agree to WorkHive&apos;s{' '}
            <Link to="/terms" className="font-semibold text-text hover:text-primary dark:text-slate-300">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="font-semibold text-text hover:text-primary dark:text-slate-300">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
