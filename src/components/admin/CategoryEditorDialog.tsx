import { FolderPlus, Image, Layers, LoaderCircle, Plus, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import {
  createAdminCategory,
  updateAdminCategory,
  type AdminCategory,
} from '../../lib/adminApi'
import { Input } from '../ui/Input'
import { AdminDialog } from './AdminDialog'

export function CategoryEditorDialog({
  category,
  categories,
  onClose,
  onSaved,
}: {
  category: AdminCategory | null
  categories: AdminCategory[]
  onClose: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState(category?.name ?? '')
  const [slug, setSlug] = useState(category?.slug ?? '')
  const [description, setDescription] = useState(category?.description ?? '')
  const [image, setImage] = useState(category?.image ?? '')
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? 0))
  const [parent, setParent] = useState(category?.parent ?? '')
  const [isFeatured, setIsFeatured] = useState(category?.isFeatured ?? false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function makeSlug(value: string) {
    return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    setError('')
    setSuccess('')
    setIsSaving(true)
    const body = {
      name: name.trim(),
      slug: makeSlug(slug),
      description: description.trim(),
      image: image.trim(),
      parent: parent || null,
      sortOrder: Number(sortOrder),
      isFeatured,
    }
    try {
      if (category) await updateAdminCategory(category._id, body)
      else await createAdminCategory(body)
      setSuccess(category ? 'Category changes saved.' : 'Category created successfully.')
      onSaved()
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Category could not be saved.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <AdminDialog
      description="Category fields are validated and saved by the protected catalog API."
      onClose={onClose}
      title={category ? 'Edit category' : 'Add category'}
    >
      {error && (
        <p aria-live="polite" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p aria-live="polite" className="mb-4 rounded-xl border border-[#d6e5d7] bg-[#edf5ed] px-4 py-3 text-sm text-[#345b3c]" role="status">
          {success}
        </p>
      )}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(250px,.85fr)]">
          <section className="rounded-2xl border border-[#e9e5dd] bg-white/75 p-4 sm:p-5">
            <h3 className="mb-4 flex items-center gap-2 font-display text-lg">
              <FolderPlus aria-hidden="true" size={18} /> Category information
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Category name"
                maxLength={100}
                onChange={(event) => {
                  const value = event.currentTarget.value
                  setName(value)
                  if (!category) setSlug(makeSlug(value))
                }}
                placeholder="e.g. Polo Shirts"
                required
                value={name}
              />
              <Input
                label="URL slug"
                maxLength={120}
                onChange={(event) => setSlug(event.currentTarget.value)}
                required
                value={slug}
              />
              <label className="grid gap-2 text-xs font-medium text-ink-muted sm:col-span-2">
                Description
                <textarea
                  className="min-h-32 w-full border border-border bg-white px-4 py-3 text-sm leading-6 text-obsidian outline-none focus:border-obsidian"
                  maxLength={2000}
                  onChange={(event) => setDescription(event.currentTarget.value)}
                  placeholder="Describe the products in this category…"
                  value={description}
                />
                <span className="text-right text-[0.65rem] font-normal text-ink-muted">
                  {description.length.toLocaleString()} / 2,000
                </span>
              </label>
            </div>
          </section>

          <div className="grid content-start gap-4">
            <section className="rounded-2xl border border-[#e9e5dd] bg-white/75 p-4 sm:p-5">
              <h3 className="mb-4 flex items-center gap-2 font-display text-lg">
                <Image aria-hidden="true" size={18} /> Category image
              </h3>
              <Input
                label="Image URL (HTTPS)"
                maxLength={2048}
                onChange={(event) => setImage(event.currentTarget.value)}
                placeholder="https://..."
                type="url"
                value={image}
              />
              <p className="mt-2 text-[0.68rem] leading-5 text-ink-muted">
                Use a secure image URL to represent this category on the storefront.
              </p>
            </section>

            <section className="rounded-2xl border border-[#e9e5dd] bg-white/75 p-4 sm:p-5">
              <h3 className="mb-4 flex items-center gap-2 font-display text-lg">
                <Layers aria-hidden="true" size={18} /> Placement
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <Input
                  label="Sort order"
                  max="100000"
                  min="0"
                  onChange={(event) => setSortOrder(event.currentTarget.value)}
                  required
                  type="number"
                  value={sortOrder}
                />
                <label className="grid gap-2 text-xs font-medium text-ink-muted">
                  Parent category
                  <select
                    className="min-h-12 w-full border border-border bg-white px-4 text-sm text-obsidian outline-none focus:border-obsidian"
                    onChange={(event) => setParent(event.currentTarget.value)}
                    value={parent}
                  >
                    <option value="">No parent</option>
                    {categories
                      .filter((entry) => entry._id !== category?._id)
                      .map((entry) => (
                        <option key={entry._id} value={entry._id}>{entry.name}</option>
                      ))}
                  </select>
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-[#e9e5dd] bg-white/75 p-4 sm:p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-lg">
                <Sparkles aria-hidden="true" size={18} /> Merchandising
              </h3>
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  checked={isFeatured}
                  className="peer sr-only"
                  onChange={(event) => setIsFeatured(event.currentTarget.checked)}
                  type="checkbox"
                />
                <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full bg-[#d6d2cc] transition-colors peer-checked:bg-obsidian after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
                <span>
                  <span className="block text-xs font-semibold">Feature this category</span>
                  <span className="mt-1 block text-[0.65rem] text-ink-muted">Show it in featured category sections.</span>
                </span>
              </label>
            </section>
          </div>
        </div>

        <footer className="-mx-4 sticky bottom-[-1rem] z-10 flex justify-end gap-2 border-t border-[#e9e5dd] bg-[#faf9f6]/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:bottom-[-1.25rem] sm:px-6">
          <button
            className="min-h-10 rounded-full border border-border bg-white px-5 text-xs font-medium"
            disabled={isSaving}
            onClick={onClose}
            type="button"
          >
            {success ? 'Done' : 'Cancel'}
          </button>
          {!success && (
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-obsidian px-5 text-xs font-semibold text-white transition-colors hover:bg-[#34332f] disabled:opacity-60"
              disabled={isSaving}
              type="submit"
            >
              {isSaving && <LoaderCircle aria-hidden="true" className="animate-spin" size={14} />}
              {!isSaving && <Plus aria-hidden="true" size={15} />}
              {isSaving ? 'Saving…' : category ? 'Save category' : 'Create category'}
            </button>
          )}
        </footer>
      </form>
    </AdminDialog>
  )
}
