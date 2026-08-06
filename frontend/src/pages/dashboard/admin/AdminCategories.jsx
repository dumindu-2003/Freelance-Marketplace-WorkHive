import { useEffect, useState } from 'react';
import * as Icons from 'lucide-react';
import { AlertTriangle, Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import Modal from '../../../components/ui/Modal';
import cn from '../../../utils/cn';

const emptyForm = { name: '', description: '', icon: 'Briefcase', image: '', order: 0 };

function CategoryIcon({ name, className }) {
  const Icon = Icons[name] || Icons.Briefcase;
  return <Icon className={className} />;
}

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description || '',
      icon: category.icon || 'Briefcase',
      image: category.image || '',
      order: category.order || 0,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Category name is required.');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        const { data } = await api.put(`/categories/${editing._id}`, form);
        setCategories((prev) => prev.map((c) => (c._id === editing._id ? data.category : c)));
        toast.success('Category updated.');
      } else {
        const { data } = await api.post('/categories', form);
        setCategories((prev) => [...prev, data.category]);
        toast.success('Category created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Could not save this category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/categories/${deleteTarget._id}`);
      setCategories((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      toast.success('Category deactivated.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || 'Could not delete this category.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-text dark:text-white">Categories</h1>
          <p className="mt-1 text-sm text-muted">Manage the marketplace category taxonomy.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary gap-2">
          <Plus className="h-4 w-4" />
          New Category
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner className="h-10 w-10" />
        </div>
      ) : error ? (
        <EmptyState icon={AlertTriangle} title="Something went wrong" description={error} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No categories yet"
          description="Create your first category to help organize gigs."
          action={
            <button type="button" onClick={openCreate} className="btn-primary">
              New Category
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <div key={category._id} className="card flex items-start gap-4 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <CategoryIcon name={category.icon} className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-semibold text-text dark:text-white">{category.name}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted">{category.description || 'No description provided.'}</p>
                <p className="mt-2 text-xs font-semibold text-primary">{category.gigCount || 0} gigs</p>
              </div>
              <div className="flex shrink-0 flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(category)}
                  aria-label={`Edit ${category.name}`}
                  className="rounded-lg p-2 text-muted transition hover:bg-slate-100 hover:text-primary dark:hover:bg-slate-800"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(category)}
                  aria-label={`Delete ${category.name}`}
                  className="rounded-lg p-2 text-muted transition hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      <Modal open={modalOpen} onClose={() => !saving && setModalOpen(false)} title={editing ? 'Edit Category' : 'New Category'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cat-name" className="label">
              Name
            </label>
            <input
              id="cat-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Graphic Design"
              className="input"
              required
            />
          </div>
          <div>
            <label htmlFor="cat-description" className="label">
              Description
            </label>
            <textarea
              id="cat-description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Short description of this category"
              className="input resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="cat-icon" className="label">
                Icon <span className="font-normal text-muted">(lucide name)</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CategoryIcon name={form.icon} className="h-5 w-5" />
                </span>
                <input
                  id="cat-icon"
                  type="text"
                  value={form.icon}
                  onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
                  placeholder="Briefcase"
                  className="input"
                />
              </div>
            </div>
            <div>
              <label htmlFor="cat-order" className="label">
                Display Order
              </label>
              <input
                id="cat-order"
                type="number"
                value={form.order}
                onChange={(e) => setForm((prev) => ({ ...prev, order: Number(e.target.value) }))}
                className="input"
              />
            </div>
          </div>
          <div>
            <label htmlFor="cat-image" className="label">
              Image URL <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="cat-image"
              type="url"
              value={form.image}
              onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.value }))}
              placeholder="https://example.com/category.jpg"
              className="input"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} disabled={saving} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} title="Delete Category" size="sm">
        <p className="text-sm text-muted">
          Are you sure you want to deactivate{' '}
          <span className={cn('font-semibold text-text dark:text-white')}>{deleteTarget?.name}</span>? It will no longer appear on the
          marketplace.
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleting} className="btn-ghost">
            Cancel
          </button>
          <button type="button" onClick={handleDelete} disabled={deleting} className="btn bg-danger text-white hover:bg-red-600">
            {deleting ? 'Deleting…' : 'Delete Category'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
