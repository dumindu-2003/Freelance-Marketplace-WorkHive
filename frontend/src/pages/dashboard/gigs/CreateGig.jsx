import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { gigService } from '../../../services/gigService';
import GigForm from './GigForm';

export default function CreateGig() {
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    try {
      const { data } = await gigService.create(payload);
      toast.success(data.message || 'Gig created successfully.');
      navigate('/dashboard/gigs');
    } catch (err) {
      toast.error(err.message || 'Failed to create gig.');
    }
  };

  return (
    <div className="container-app px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-text dark:text-white">Create a New Gig</h1>
        <p className="mt-1 text-sm text-muted">
          Showcase your skills with a compelling listing that attracts the right clients.
        </p>
      </div>

      <GigForm onSubmit={handleCreate} submitLabel="Publish Gig" />
    </div>
  );
}
