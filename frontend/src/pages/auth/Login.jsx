import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const HIGHLIGHTS = [
  { icon: ShieldCheck, text: 'Secure escrow payments on every order' },
  { icon: Users, text: 'Access to 15,000+ vetted professionals' },
  { icon: Sparkles, text: 'Personalized project matches, faster hiring' },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: '', password: '' } });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await login(values);
      toast.success('Welcome back!');
      const redirectTo = location.state?.from?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(error.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary to-secondary lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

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
            Connect. Hire. Grow.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/85">
            Sign in to manage your projects, message top talent, and keep every order moving
            forward, all in one place.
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
          <Link to="/" className="mb-10 inline-flex font-display text-2xl font-extrabold text-text dark:text-white lg:hidden">
            Work<span className="text-primary">Hive</span>
          </Link>

          <h1 className="font-display text-3xl font-bold text-text dark:text-white">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Create one for free
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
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

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="label mb-1.5">
                  Password
                </label>
                <Link to="/forgot-password" className="mb-1.5 text-xs font-semibold text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="input pl-11 pr-11"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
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

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-base">
              {submitting ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4.5 w-4.5" />
                </>
              )}
            </button>
          </form>

          <div className="my-7 flex items-center gap-4">
            <span className="h-px flex-1 bg-border dark:bg-slate-800" />
            <span className="text-xs font-medium uppercase tracking-wide text-muted">
              Or continue with
            </span>
            <span className="h-px flex-1 bg-border dark:bg-slate-800" />
          </div>

          <button
            type="button"
            disabled
            title="Google Sign-In coming soon"
            className="btn-outline w-full cursor-not-allowed justify-center py-3.5 text-base opacity-60"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.29 1.48-1.14 2.73-2.42 3.58v2.98h3.91c2.29-2.11 3.56-5.19 3.56-8.8z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.27 0 6-1.08 8-2.93l-3.91-2.98c-1.08.72-2.46 1.16-4.09 1.16-3.16 0-5.83-2.13-6.79-5H1.18v3.09C3.17 21.3 7.26 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.21 14.25a7.2 7.2 0 010-4.5V6.66H1.18a12 12 0 000 10.68l4.03-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.45-3.45C18 1.19 15.27 0 12 0 7.26 0 3.17 2.7 1.18 6.66l4.03 3.09c.96-2.87 3.63-5 6.79-5z"
              />
            </svg>
            Sign in with Google
          </button>

          <p className="mt-8 text-center text-xs text-muted">
            By signing in, you agree to WorkHive&apos;s{' '}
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
