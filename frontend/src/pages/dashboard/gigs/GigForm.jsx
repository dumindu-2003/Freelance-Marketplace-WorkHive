import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ImagePlus, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import Spinner from '../../../components/ui/Spinner';
import cn from '../../../utils/cn';

const PACKAGE_TIERS = ['basic', 'standard', 'premium'];

const emptyPackage = (name) => ({
  name,
  title: '',
  description: '',
  price: '',
  deliveryTime: '',
  revisions: 1,
  features: [''],
});

function buildPackages(existing = []) {
  return PACKAGE_TIERS.map((name) => {
    const found = existing.find((pkg) => pkg.name === name);
    if (!found) return emptyPackage(name);
    return {
      name,
      title: found.title || '',
      description: found.description || '',
      price: found.price ?? '',
      deliveryTime: found.deliveryTime ?? '',
      revisions: found.revisions ?? 1,
      features: found.features?.length ? found.features : [''],
    };
  });
}

export default function GigForm({ initialGig, onSubmit, submitLabel = 'Publish Gig' }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: initialGig?.title || '',
      description: initialGig?.description || '',
      category: typeof initialGig?.category === 'string' ? initialGig.category : initialGig?.category?._id || '',
      subcategory: initialGig?.subcategory || '',
    },
  });

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [tags, setTags] = useState(initialGig?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [images, setImages] = useState(initialGig?.images || []);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [packages, setPackages] = useState(buildPackages(initialGig?.packages));
  const [faq, setFaq] = useState(initialGig?.faq?.length ? initialGig.faq : []);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    api
      .get('/categories')
      .then(({ data }) => {
        if (active) setCategories(data.categories || []);
      })
      .catch(() => {
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialGig) {
      reset({
        title: initialGig.title || '',
        description: initialGig.description || '',
        category: typeof initialGig.category === 'string' ? initialGig.category : initialGig.category?._id || '',
        subcategory: initialGig.subcategory || '',
      });
      setTags(initialGig.tags || []);
      setImages(initialGig.images || []);
      setPackages(buildPackages(initialGig.packages));
      setFaq(initialGig.faq?.length ? initialGig.faq : []);
    }
  }, [initialGig, reset]);

  const addTag = () => {
    const value = tagInput.trim().replace(/,$/, '');
    if (value && !tags.includes(value)) setTags((prev) => [...prev, value]);
    setTagInput('');
  };

  const handleTagKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag();
    }
  };

  const removeTag = (tag) => setTags((prev) => prev.filter((t) => t !== tag));

  const addImageUrl = () => {
    const value = imageUrlInput.trim();
    if (!value) return;
    try {
      // eslint-disable-next-line no-new
      new URL(value);
    } catch {
      toast.error('Please enter a valid image URL.');
      return;
    }
    setImages((prev) => [...prev, value]);
    setImageUrlInput('');
  };

  const removeImage = (index) => setImages((prev) => prev.filter((_, i) => i !== index));

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImages((prev) => [...prev, data.url]);
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const updatePackageField = (index, field, value) => {
    setPackages((prev) => prev.map((pkg, i) => (i === index ? { ...pkg, [field]: value } : pkg)));
  };

  const updateFeature = (pkgIndex, featureIndex, value) => {
    setPackages((prev) =>
      prev.map((pkg, i) =>
        i === pkgIndex
          ? { ...pkg, features: pkg.features.map((f, fi) => (fi === featureIndex ? value : f)) }
          : pkg
      )
    );
  };

  const addFeature = (pkgIndex) => {
    setPackages((prev) => prev.map((pkg, i) => (i === pkgIndex ? { ...pkg, features: [...pkg.features, ''] } : pkg)));
  };

  const removeFeature = (pkgIndex, featureIndex) => {
    setPackages((prev) =>
      prev.map((pkg, i) =>
        i === pkgIndex ? { ...pkg, features: pkg.features.filter((_, fi) => fi !== featureIndex) } : pkg
      )
    );
  };

  const addFaqItem = () => setFaq((prev) => [...prev, { question: '', answer: '' }]);
  const updateFaqItem = (index, field, value) =>
    setFaq((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  const removeFaqItem = (index) => setFaq((prev) => prev.filter((_, i) => i !== index));

  const submitForm = async (values) => {
    if (images.length === 0) {
      toast.error('Please add at least one gig image.');
      return;
    }

    const basicPkg = packages.find((pkg) => pkg.name === 'basic');
    if (!basicPkg?.title || !basicPkg?.price || !basicPkg?.deliveryTime) {
      toast.error('The Basic package requires a title, price and delivery time.');
      return;
    }

    for (const pkg of packages) {
      const hasAnyValue = pkg.title || pkg.description || pkg.price || pkg.deliveryTime;
      if (pkg.name !== 'basic' && !hasAnyValue) continue;
      if (Number(pkg.price) < 5) {
        toast.error(`${pkg.name} package price must be at least $5.`);
        return;
      }
      if (Number(pkg.deliveryTime) < 1) {
        toast.error(`${pkg.name} package delivery time must be at least 1 day.`);
        return;
      }
    }

    const cleanedPackages = packages
      .filter((pkg) => pkg.name === 'basic' || pkg.title || pkg.price)
      .map((pkg) => ({
        name: pkg.name,
        title: pkg.title,
        description: pkg.description,
        price: Number(pkg.price),
        deliveryTime: Number(pkg.deliveryTime),
        revisions: Number(pkg.revisions) || 0,
        features: pkg.features.map((f) => f.trim()).filter(Boolean),
      }));

    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category,
      subcategory: values.subcategory?.trim() || '',
      tags,
      images,
      packages: cleanedPackages,
      faq: faq.filter((item) => item.question.trim() && item.answer.trim()),
    };

    await onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-8" noValidate>
      {/* Basic info */}
      <section className="card p-6">
        <h2 className="mb-5 font-display text-lg font-semibold text-text dark:text-white">Overview</h2>
        <div className="space-y-5">
          <div>
            <label htmlFor="title" className="label">
              Gig Title
            </label>
            <input
              id="title"
              type="text"
              maxLength={120}
              placeholder="I will design a modern logo for your brand"
              aria-invalid={!!errors.title}
              className="input"
              {...register('title', { required: 'Title is required.', maxLength: 120, minLength: { value: 10, message: 'Title must be at least 10 characters.' } })}
            />
            {errors.title && <p className="mt-1.5 text-xs text-danger">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="label">
                Category
              </label>
              <select
                id="category"
                aria-invalid={!!errors.category}
                className="input"
                disabled={categoriesLoading}
                {...register('category', { required: 'Please select a category.' })}
              >
                <option value="">{categoriesLoading ? 'Loading categories…' : 'Select a category'}</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.category && <p className="mt-1.5 text-xs text-danger">{errors.category.message}</p>}
            </div>

            <div>
              <label htmlFor="subcategory" className="label">
                Subcategory <span className="font-normal text-muted">(optional)</span>
              </label>
              <input id="subcategory" type="text" placeholder="e.g. Logo Design" className="input" {...register('subcategory')} />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="label">
              Description
            </label>
            <textarea
              id="description"
              rows={6}
              maxLength={5000}
              placeholder="Describe what you offer, your process, and what makes your service unique…"
              aria-invalid={!!errors.description}
              className="input resize-y"
              {...register('description', {
                required: 'Description is required.',
                minLength: { value: 50, message: 'Description must be at least 50 characters.' },
              })}
            />
            {errors.description && <p className="mt-1.5 text-xs text-danger">{errors.description.message}</p>}
          </div>

          <div>
            <label htmlFor="tags" className="label">
              Tags <span className="font-normal text-muted">(press Enter to add)</span>
            </label>
            <input
              id="tags"
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              onBlur={addTag}
              placeholder="e.g. logo, branding, minimalist"
              className="input"
            />
            {tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                  >
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove tag ${tag}`}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Images */}
      <section className="card p-6">
        <h2 className="mb-1 font-display text-lg font-semibold text-text dark:text-white">Gallery Images</h2>
        <p className="mb-5 text-sm text-muted">Add at least one image URL, or upload directly from your device.</p>

        {images.length > 0 && (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((image, index) => (
              <div key={image + index} className="group relative aspect-video overflow-hidden rounded-xl border border-border dark:border-slate-700">
                <img src={image} alt={`Gig preview ${index + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  aria-label={`Remove image ${index + 1}`}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <ImagePlus className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addImageUrl();
                }
              }}
              placeholder="Paste an image URL"
              className="input pl-10"
            />
          </div>
          <button type="button" onClick={addImageUrl} className="btn-outline gap-2 whitespace-nowrap">
            <Plus className="h-4 w-4" />
            Add URL
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="btn-outline gap-2 whitespace-nowrap"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? 'Uploading…' : 'Upload File'}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
        </div>
      </section>

      {/* Packages */}
      <section className="card p-6">
        <h2 className="mb-1 font-display text-lg font-semibold text-text dark:text-white">Pricing Packages</h2>
        <p className="mb-5 text-sm text-muted">
          The Basic package is required. Standard and Premium are optional upsells.
        </p>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {packages.map((pkg, index) => (
            <div key={pkg.name} className="rounded-2xl border border-border p-4 dark:border-slate-800">
              <h3 className="mb-3 font-display text-sm font-bold capitalize text-text dark:text-white">
                {pkg.name} {pkg.name === 'basic' && <span className="text-danger">*</span>}
              </h3>

              <div className="space-y-3">
                <input
                  type="text"
                  value={pkg.title}
                  onChange={(e) => updatePackageField(index, 'title', e.target.value)}
                  placeholder="Package title"
                  className="input !py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={pkg.description}
                  onChange={(e) => updatePackageField(index, 'description', e.target.value)}
                  placeholder="Short description"
                  className="input resize-none !py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs text-muted">Price ($)</label>
                    <input
                      type="number"
                      min="5"
                      value={pkg.price}
                      onChange={(e) => updatePackageField(index, 'price', e.target.value)}
                      className="input !py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-muted">Delivery (days)</label>
                    <input
                      type="number"
                      min="1"
                      value={pkg.deliveryTime}
                      onChange={(e) => updatePackageField(index, 'deliveryTime', e.target.value)}
                      className="input !py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted">Revisions</label>
                  <input
                    type="number"
                    min="0"
                    value={pkg.revisions}
                    onChange={(e) => updatePackageField(index, 'revisions', e.target.value)}
                    className="input !py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-muted">Features</label>
                  <div className="space-y-2">
                    {pkg.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) => updateFeature(index, featureIndex, e.target.value)}
                          placeholder="e.g. 2 concepts included"
                          className="input !py-1.5 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeFeature(index, featureIndex)}
                          aria-label="Remove feature"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-slate-100 hover:text-danger dark:hover:bg-slate-800"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addFeature(index)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add feature
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="card p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-text dark:text-white">FAQ</h2>
            <p className="text-sm text-muted">Answer common questions buyers might have.</p>
          </div>
          <button type="button" onClick={addFaqItem} className="btn-outline gap-2 text-sm">
            <Plus className="h-4 w-4" />
            Add Question
          </button>
        </div>

        {faq.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted dark:border-slate-700">
            No FAQ items yet.
          </p>
        ) : (
          <div className="space-y-4">
            {faq.map((item, index) => (
              <div key={index} className="rounded-xl border border-border p-4 dark:border-slate-800">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">Question {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeFaqItem(index)}
                    aria-label={`Remove question ${index + 1}`}
                    className="text-muted hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) => updateFaqItem(index, 'question', e.target.value)}
                  placeholder="Question"
                  className="input mb-2 !py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={item.answer}
                  onChange={(e) => updateFaqItem(index, 'answer', e.target.value)}
                  placeholder="Answer"
                  className="input resize-none !py-2 text-sm"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex items-center justify-end gap-3">
        <button type="submit" disabled={isSubmitting} className={cn('btn-primary min-w-[160px]', isSubmitting && 'opacity-80')}>
          {isSubmitting ? (
            <>
              <Spinner className="h-4 w-4 border-white/30 border-t-white" />
              Saving…
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  );
}
