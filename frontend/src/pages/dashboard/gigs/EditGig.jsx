import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FileWarning } from 'lucide-react';
import toast from 'react-hot-toast';
import { gigService } from '../../../services/gigService';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import GigForm from './GigForm';

export default function EditGig() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [gig, setGig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchGig = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await gigService.getById(id);
        if (active) setGig(data.gig);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load this gig.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchGig();
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    try {
      const { data } = await gigService.update(id, payload);
      toast.success(data.message || 'Gig updated successfully.');
      navigate('/dashboard/gigs');
    } catch (err) {
      toast.error(err.message || 'Failed to update gig.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error || !gig) {
    return (
      <div className="container-app px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={FileWarning}
          title="Gig not found"
          description={error || 'This gig may have been removed.'}
          action={
            <Link to="/dashboard/gigs" className="btn-primary">
              Back to My Gigs
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-app px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-text dark:text-white">Edit Gig</h1>
        <p className="mt-1 text-sm text-muted">Update your listing to keep it fresh and accurate.</p>
      </div>

      <GigForm initialGig={gig} onSubmit={handleUpdate} submitLabel="Save Changes" />
    </div>
  );
}
