import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  Briefcase,
  Calendar,
  ExternalLink,
  GraduationCap,
  Languages,
  MapPin,
  MessageCircle,
  ShoppingBag,
  UserX,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../../services/userService';
import api from '../../services/api';
import GigCard from '../../components/gigs/GigCard';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import StarRating from '../../components/ui/StarRating';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';

function formatMonthYear(date) {
  if (!date) return 'Present';
  return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function FreelancerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [profile, setProfile] = useState(null);
  const [gigs, setGigs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [contacting, setContacting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await userService.getProfile(id);
        if (!active) return;
        setProfile(data.user);
        setGigs(data.gigs || []);
        setReviews(data.reviews || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load this profile.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProfile();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (user?.savedFreelancers) {
      const ids = user.savedFreelancers.map((f) => (typeof f === 'string' ? f : f._id));
      setIsSaved(ids.includes(id));
    } else {
      setIsSaved(false);
    }
  }, [user, id]);

  const handleContact = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to send a message.');
      navigate('/login');
      return;
    }
    if (user?._id === id) return;
    setContacting(true);
    try {
      const { data } = await api.post('/chat', { participantId: id });
      navigate(`/dashboard/messages?c=${data.conversation._id}`);
    } catch (err) {
      toast.error(err.message || 'Could not start a conversation.');
    } finally {
      setContacting(false);
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to save freelancers.');
      navigate('/login');
      return;
    }
    setSaving(true);
    const previous = isSaved;
    setIsSaved(!previous);
    try {
      const { data } = await userService.saveFreelancer(id);
      setIsSaved(data.saved);
      toast.success(data.saved ? 'Freelancer saved.' : 'Removed from saved freelancers.');
    } catch (err) {
      setIsSaved(previous);
      toast.error(err.message || 'Could not update saved freelancers.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="container-app px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={UserX}
          title="Freelancer not found"
          description={error || 'This profile may have been removed or is unavailable.'}
          action={
            <Link to="/freelancers" className="btn-primary">
              Back to Freelancers
            </Link>
          }
        />
      </div>
    );
  }

  const isOwnProfile = user?._id === profile._id;

  return (
    <div>
      {/* Cover */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-200 dark:bg-slate-800 sm:h-64">
        {profile.coverImage && <img src={profile.coverImage} alt="" className="h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      <div className="container-app px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-16 mb-8 flex flex-col items-center gap-4 sm:-mt-20 sm:flex-row sm:items-end">
          <img
            src={profile.avatar}
            alt=""
            className="h-32 w-32 shrink-0 rounded-2xl border-4 border-white object-cover shadow-lg dark:border-slate-900 sm:h-40 sm:w-40"
          />
          <div className="flex-1 text-center sm:pb-2 sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="font-display text-2xl font-bold text-text dark:text-white">{profile.name}</h1>
              {profile.isVerified && (
                <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
              )}
              {profile.isOnline && (
                <span className="flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  Online
                </span>
              )}
            </div>
            {profile.title && <p className="mt-1 text-sm font-medium text-muted">{profile.title}</p>}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-sm text-muted sm:justify-start">
              <StarRating rating={profile.rating} size="sm" />
              <span>({profile.reviewCount || 0} reviews)</span>
              {profile.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Member since {formatDate(profile.createdAt)}
              </span>
            </div>
          </div>

          {!isOwnProfile && (
            <div className="flex shrink-0 items-center gap-2 pb-2">
              <button
                type="button"
                onClick={handleToggleSave}
                disabled={saving}
                aria-pressed={isSaved}
                className="btn-outline gap-2"
              >
                <svg
                  viewBox="0 0 24 24"
                  className={cnHeart(isSaved)}
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 21s-7.5-4.6-10-9.1C.5 8.5 2 4.8 5.6 4.1c2-.4 4 .5 5.4 2.3 1.4-1.8 3.4-2.7 5.4-2.3C20 4.8 21.5 8.5 20 11.9 17.5 16.4 12 21 12 21z"
                  />
                </svg>
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button type="button" onClick={handleContact} disabled={contacting} className="btn-outline gap-2">
                <MessageCircle className="h-4 w-4" />
                {contacting ? 'Opening…' : 'Contact Me'}
              </button>
              <Link to="/marketplace" className="btn-primary gap-2">
                <ShoppingBag className="h-4 w-4" />
                Hire Now
              </Link>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-10 pb-16 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-10">
            {profile.bio && (
              <section>
                <h2 className="mb-3 font-display text-lg font-semibold text-text dark:text-white">About Me</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{profile.bio}</p>
              </section>
            )}

            {profile.skills?.length > 0 && (
              <section>
                <h2 className="mb-3 font-display text-lg font-semibold text-text dark:text-white">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {profile.portfolio?.length > 0 && (
              <section>
                <h2 className="mb-3 font-display text-lg font-semibold text-text dark:text-white">Portfolio</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {profile.portfolio.map((item, index) => (
                    <div key={item.title + index} className="card overflow-hidden">
                      {item.image && (
                        <div className="aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-semibold text-text dark:text-white">{item.title}</h3>
                          {item.link && (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noreferrer noopener"
                              aria-label={`Open ${item.title} link`}
                              className="shrink-0 text-muted hover:text-primary"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                        {item.description && <p className="mt-1.5 text-sm text-muted">{item.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {profile.experience?.length > 0 && (
              <section>
                <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-text dark:text-white">
                  <Briefcase className="h-5 w-5 text-primary" />
                  Experience
                </h2>
                <div className="space-y-5">
                  {profile.experience.map((exp, index) => (
                    <div key={exp.title + index} className="flex gap-4">
                      <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                      <div>
                        <h3 className="text-sm font-semibold text-text dark:text-white">{exp.title}</h3>
                        <p className="text-sm text-muted">
                          {exp.company}
                          {exp.location ? ` · ${exp.location}` : ''}
                        </p>
                        <p className="text-xs text-muted">
                          {formatMonthYear(exp.from)} – {exp.current ? 'Present' : formatMonthYear(exp.to)}
                        </p>
                        {exp.description && <p className="mt-1.5 text-sm text-muted">{exp.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {profile.education?.length > 0 && (
              <section>
                <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-text dark:text-white">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  Education
                </h2>
                <div className="space-y-5">
                  {profile.education.map((edu, index) => (
                    <div key={edu.school + index} className="flex gap-4">
                      <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                      <div>
                        <h3 className="text-sm font-semibold text-text dark:text-white">
                          {edu.degree}
                          {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}
                        </h3>
                        <p className="text-sm text-muted">{edu.school}</p>
                        <p className="text-xs text-muted">
                          {formatMonthYear(edu.from)} – {formatMonthYear(edu.to)}
                        </p>
                        {edu.description && <p className="mt-1.5 text-sm text-muted">{edu.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {profile.languages?.length > 0 && (
              <section>
                <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-text dark:text-white">
                  <Languages className="h-5 w-5 text-primary" />
                  Languages
                </h2>
                <div className="flex flex-wrap gap-3">
                  {profile.languages.map((lang, index) => (
                    <span
                      key={lang.name + index}
                      className="rounded-xl border border-border px-3.5 py-2 text-sm text-text dark:border-slate-700 dark:text-slate-200"
                    >
                      <span className="font-semibold">{lang.name}</span>
                      <span className="text-muted"> · {lang.level}</span>
                    </span>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="mb-4 font-display text-lg font-semibold text-text dark:text-white">
                Gigs by {profile.name.split(' ')[0]} ({gigs.length})
              </h2>
              {gigs.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted dark:border-slate-700">
                  No active gigs yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {gigs.map((gig) => (
                    <GigCard key={gig._id} gig={{ ...gig, seller: profile }} />
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="mb-4 font-display text-lg font-semibold text-text dark:text-white">
                Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted dark:border-slate-700">
                  No reviews yet.
                </p>
              ) : (
                <div className="space-y-5">
                  {reviews.map((review) => (
                    <div key={review._id} className="card p-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={review.reviewer?.avatar}
                          alt=""
                          className="h-10 w-10 rounded-full border border-border object-cover dark:border-slate-700"
                        />
                        <div>
                          <p className="text-sm font-semibold text-text dark:text-white">{review.reviewer?.name}</p>
                          <p className="text-xs text-muted">
                            {review.gig?.title ? `${review.gig.title} · ` : ''}
                            {formatDate(review.createdAt)}
                          </p>
                        </div>
                        <div className="ml-auto">
                          <StarRating rating={review.rating} size="sm" showValue={false} />
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-muted">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="card space-y-5 p-6">
              <h2 className="font-display text-base font-semibold text-text dark:text-white">Stats</h2>
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs text-muted">Hourly Rate</dt>
                  <dd className="mt-1 text-sm font-semibold text-text dark:text-white">
                    {profile.hourlyRate > 0 ? `$${profile.hourlyRate}/hr` : 'On request'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Completed Orders</dt>
                  <dd className="mt-1 text-sm font-semibold text-text dark:text-white">{profile.completedOrders || 0}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Response Time</dt>
                  <dd className="mt-1 text-sm font-semibold text-text dark:text-white">{profile.responseTime || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Rating</dt>
                  <dd className="mt-1 text-sm font-semibold text-text dark:text-white">
                    {Number(profile.rating || 0).toFixed(1)} / 5.0
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function cnHeart(isSaved) {
  return `h-4 w-4 ${isSaved ? 'fill-danger stroke-danger' : 'fill-none stroke-current'}`;
}
