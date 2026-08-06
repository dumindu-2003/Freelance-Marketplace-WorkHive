import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Lock, MapPin, Moon, Save, Shield, User, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../../../services/userService';
import { authService } from '../../../services/authService';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import Spinner from '../../../components/ui/Spinner';
import cn from '../../../utils/cn';

export default function Settings() {
  const { user, updateUser } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const isFreelancer = user?.role === 'freelancer';

  const [skills, setSkills] = useState(user?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      title: user?.title || '',
      bio: user?.bio || '',
      location: user?.location || '',
      hourlyRate: user?.hourlyRate || '',
      avatar: user?.avatar || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    watch: watchPassword,
    formState: { errors: passwordErrors },
  } = useForm({ defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } });

  const avatarPreview = watch('avatar');
  const newPasswordValue = watchPassword('newPassword');

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        title: user.title || '',
        bio: user.bio || '',
        location: user.location || '',
        hourlyRate: user.hourlyRate || '',
        avatar: user.avatar || '',
      });
      setSkills(user.skills || []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const addSkill = () => {
    const value = skillInput.trim().replace(/,$/, '');
    if (value && !skills.includes(value)) setSkills((prev) => [...prev, value]);
    setSkillInput('');
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill();
    }
  };

  const removeSkill = (skill) => setSkills((prev) => prev.filter((s) => s !== skill));

  const onSubmitProfile = async (values) => {
    setSavingProfile(true);
    try {
      const payload = {
        name: values.name.trim(),
        title: values.title?.trim() || '',
        bio: values.bio?.trim() || '',
        location: values.location?.trim() || '',
        avatar: values.avatar?.trim() || undefined,
        skills,
      };
      if (isFreelancer) payload.hourlyRate = Number(values.hourlyRate) || 0;

      const { data } = await userService.updateProfile(payload);
      updateUser(data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Could not update your profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const onSubmitPassword = async (values) => {
    setSavingPassword(true);
    try {
      const { data } = await authService.updatePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      if (data.token) localStorage.setItem('workhive_token', data.token);
      toast.success('Password updated successfully.');
      resetPassword();
    } catch (err) {
      toast.error(err.message || 'Could not update your password.');
    } finally {
      setSavingPassword(false);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-text dark:text-white">Settings</h1>
        <p className="mt-1 text-sm text-muted">Manage your profile, security, and preferences.</p>
      </div>

      {/* Profile */}
      <form onSubmit={handleSubmit(onSubmitProfile)} className="card space-y-6 p-6" noValidate>
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          <h2 className="font-display text-base font-semibold text-text dark:text-white">Profile Information</h2>
        </div>

        <div className="flex items-center gap-4">
          <img
            src={avatarPreview || user.avatar}
            alt=""
            className="h-16 w-16 shrink-0 rounded-full border border-border object-cover dark:border-slate-700"
          />
          <div className="flex-1">
            <label htmlFor="avatar" className="label">
              Avatar URL
            </label>
            <input id="avatar" type="url" placeholder="https://example.com/avatar.jpg" className="input" {...register('avatar')} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="label">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              className="input"
              aria-invalid={!!errors.name}
              {...register('name', { required: 'Name is required.', minLength: { value: 2, message: 'Name is too short.' } })}
            />
            {errors.name && <p className="mt-1.5 text-xs text-danger">{errors.name.message}</p>}
          </div>
          <div>
            <label htmlFor="title" className="label">
              Professional Title
            </label>
            <input id="title" type="text" placeholder="e.g. Senior UI/UX Designer" className="input" {...register('title')} />
          </div>
        </div>

        <div>
          <label htmlFor="bio" className="label">
            Bio
          </label>
          <textarea
            id="bio"
            rows={4}
            maxLength={2000}
            placeholder="Tell others about yourself…"
            className="input resize-none"
            {...register('bio')}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="location" className="label">
              Location
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id="location" type="text" placeholder="City, Country" className="input pl-10" {...register('location')} />
            </div>
          </div>
          {isFreelancer && (
            <div>
              <label htmlFor="hourlyRate" className="label">
                Hourly Rate (USD)
              </label>
              <input id="hourlyRate" type="number" min="0" step="1" className="input" {...register('hourlyRate')} />
            </div>
          )}
        </div>

        {isFreelancer && (
          <div>
            <label htmlFor="skills" className="label">
              Skills <span className="font-normal text-muted">(press Enter to add)</span>
            </label>
            <input
              id="skills"
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              onBlur={addSkill}
              placeholder="e.g. React, Figma, Copywriting"
              className="input"
            />
            {skills.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end border-t border-border pt-5 dark:border-slate-800">
          <button
            type="submit"
            disabled={savingProfile || (!isDirty && skills.length === (user.skills || []).length)}
            className="btn-primary gap-2"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Password */}
      <form onSubmit={handlePasswordSubmit(onSubmitPassword)} className="card space-y-6 p-6" noValidate>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h2 className="font-display text-base font-semibold text-text dark:text-white">Password & Security</h2>
        </div>

        <div>
          <label htmlFor="currentPassword" className="label">
            Current Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="currentPassword"
              type={showCurrent ? 'text' : 'password'}
              className="input pl-10 pr-11"
              aria-invalid={!!passwordErrors.currentPassword}
              {...registerPassword('currentPassword', { required: 'Current password is required.' })}
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-text dark:hover:text-white"
              aria-label={showCurrent ? 'Hide password' : 'Show password'}
            >
              {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {passwordErrors.currentPassword && <p className="mt-1.5 text-xs text-danger">{passwordErrors.currentPassword.message}</p>}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="newPassword" className="label">
              New Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="newPassword"
                type={showNew ? 'text' : 'password'}
                className="input pl-10 pr-11"
                aria-invalid={!!passwordErrors.newPassword}
                {...registerPassword('newPassword', {
                  required: 'New password is required.',
                  minLength: { value: 6, message: 'At least 6 characters.' },
                })}
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-text dark:hover:text-white"
                aria-label={showNew ? 'Hide password' : 'Show password'}
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {passwordErrors.newPassword && <p className="mt-1.5 text-xs text-danger">{passwordErrors.newPassword.message}</p>}
          </div>
          <div>
            <label htmlFor="confirmPassword" className="label">
              Confirm New Password
            </label>
            <input
              id="confirmPassword"
              type={showNew ? 'text' : 'password'}
              className="input"
              aria-invalid={!!passwordErrors.confirmPassword}
              {...registerPassword('confirmPassword', {
                required: 'Please confirm your new password.',
                validate: (value) => value === newPasswordValue || 'Passwords do not match.',
              })}
            />
            {passwordErrors.confirmPassword && <p className="mt-1.5 text-xs text-danger">{passwordErrors.confirmPassword.message}</p>}
          </div>
        </div>

        <div className="flex justify-end border-t border-border pt-5 dark:border-slate-800">
          <button type="submit" disabled={savingPassword} className="btn-primary gap-2">
            <Shield className="h-4 w-4" />
            {savingPassword ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Appearance */}
      <div className="card space-y-4 p-6">
        <div className="flex items-center gap-2">
          <Moon className="h-5 w-5 text-primary" />
          <h2 className="font-display text-base font-semibold text-text dark:text-white">Appearance</h2>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border p-4 dark:border-slate-800">
          <div>
            <p className="text-sm font-semibold text-text dark:text-white">Dark Mode</p>
            <p className="mt-0.5 text-xs text-muted">
              Your preference is saved locally on this device. You can also toggle it from the header.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleDarkMode}
            role="switch"
            aria-checked={darkMode}
            aria-label="Toggle dark mode"
            className={cn(
              'relative h-7 w-12 shrink-0 rounded-full transition-colors',
              darkMode ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'
            )}
          >
            <span
              className={cn(
                'absolute top-1 h-5 w-5 rounded-full bg-white shadow-md transition-transform',
                darkMode ? 'translate-x-6' : 'translate-x-1'
              )}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
