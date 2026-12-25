import {
  Box,
  ImagePlus,
  Layers,
  LoaderCircle,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import {
  archiveAdminProduct,
  removeUnattachedAdminImage,
  saveAdminProduct,
  uploadAdminProductImages,
  type AdminCategory,
  type AdminProduct,
} from '../../lib/adminApi'
import { Input } from '../ui/Input'
import { AdminDialog } from './AdminDialog'

type ImageAsset = { url: string; publicId: string }
const missingImageMessage = 'Upload at least one product image before saving.'

type VariantDraft = {
  key: string
  sku: string
  colorName: string
  colorHex: string
  size: string
  stock: number
  isExisting: boolean
}

function createVariant(): VariantDraft {
  return {
    key: crypto.randomUUID(),
    sku: '',
    colorName: '',
    colorHex: '#222222',
    size: '',
    stock: 0,
    isExisting: false,
  }
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function ProductEditorDialog({
  product,
  categories,
  onClose,
  onSaved,
  canArchive,
}: {
  product: AdminProduct | null
  categories: AdminCategory[]
  onClose: () => void
  onSaved: () => void
  canArchive: boolean
}) {
  const [name, setName] = useState(product?.name ?? '')
  const [slug, setSlug] = useState(product?.slug ?? '')
  const [isSlugEdited, setIsSlugEdited] = useState(Boolean(product))
  const [description, setDescription] = useState(product?.description ?? '')
  const [categoryId, setCategoryId] = useState(product?.category?._id ?? '')
  const [price, setPrice] = useState(String(product?.price ?? ''))
  const [discountPrice, setDiscountPrice] = useState(
    product?.discountPrice == null ? '' : String(product.discountPrice),
  )
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false)
  const [assets, setAssets] = useState<ImageAsset[]>(
    product?.imageAssets ?? [],
  )
  const [images, setImages] = useState<string[]>(product?.images ?? [])
  const [newUploads, setNewUploads] = useState<ImageAsset[]>([])
  const [variants, setVariants] = useState<VariantDraft[]>(
    product?.variants.map((variant) => ({
      key: crypto.randomUUID(),
      sku: variant.sku,
      colorName: variant.color.name,
      colorHex: variant.color.hex ?? '#222222',
      size: variant.size,
      stock: variant.stock,
      isExisting: true,
    })) ?? [createVariant()],
  )
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isComplete, setIsComplete] = useState(false)
  const [isArchiving, setIsArchiving] = useState(false)

  function updateVariant(key: string, patch: Partial<VariantDraft>) {
    setVariants((current) =>
      current.map((variant) =>
        variant.key === key ? { ...variant, ...patch } : variant,
      ),
    )
  }

  async function removeNewVariant(key: string) {
    setVariants((current) => current.filter((variant) => variant.key !== key))
  }

  async function uploadFiles(files: File[]) {
    if (!files.length) return
    if (files.length > 8) {
      setError('Upload up to 8 images at a time.')
      return
    }

    setIsUploading(true)
    setError('')
    setSuccess('')
    try {
      const uploaded = await uploadAdminProductImages(files)
      setAssets((current) => [...current, ...uploaded])
      setImages((current) => [...current, ...uploaded.map((asset) => asset.url)])
      setNewUploads((current) => [...current, ...uploaded])
      setSuccess(`${uploaded.length} image${uploaded.length === 1 ? '' : 's'} uploaded securely.`)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Image upload failed.')
    } finally {
      setIsUploading(false)
    }
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    await uploadFiles(files)
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    if (!isUploading && !isSaving) {
      void uploadFiles(Array.from(event.dataTransfer.files))
    }
  }

  async function removeNewUpload(asset: ImageAsset) {
    setError('')
    try {
      await removeUnattachedAdminImage(asset.publicId)
      setAssets((current) => current.filter((item) => item.publicId !== asset.publicId))
      setImages((current) => current.filter((image) => image !== asset.url))
      setNewUploads((current) => current.filter((item) => item.publicId !== asset.publicId))
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'The uploaded image could not be removed.')
    }
  }

  async function handleClose() {
    if (isUploading || isSaving || isArchiving) return
    if (newUploads.length) {
      setIsUploading(true)
      setError('')
      try {
        await Promise.all(
          newUploads.map((asset) => removeUnattachedAdminImage(asset.publicId)),
        )
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Uploaded images could not be cleaned up.',
        )
        setIsUploading(false)
        return
      }
      setIsUploading(false)
    }
    onClose()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isComplete || isSaving || isUploading) return
    setError('')
    setSuccess('')
    const normalizedVariants = variants.map((variant) => ({
      sku: variant.sku.trim().toUpperCase(),
      color: { name: variant.colorName.trim(), hex: variant.colorHex },
      size: variant.size.trim(),
      stock: product
        ? variant.isExisting
          ? variant.stock
          : 0
        : variant.stock,
    }))
    const variantCombinations = normalizedVariants.map(
      (variant) => `${variant.color.name.toLowerCase()}|${variant.size.toLowerCase()}`,
    )
    if (new Set(variantCombinations).size !== variantCombinations.length) {
      setError('Each color and size combination must be unique.')
      return
    }
    if (!images.length) {
      setError(missingImageMessage)
      document
        .getElementById('product-image-upload')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (!variants.length) {
      setError('Add at least one color and size variant.')
      return
    }

    setIsSaving(true)
    try {
      const body: Record<string, unknown> = {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        description: description.trim(),
        category: categoryId,
        price: Number(price),
        images,
        imageAssets: assets,
        variants: normalizedVariants,
        isFeatured,
      }
      if (discountPrice !== '') body.discountPrice = Number(discountPrice)
      else body.discountPrice = null
      await saveAdminProduct(product?._id ?? null, body)
      setNewUploads([])
      setSuccess(product ? 'Product changes saved.' : 'Product created successfully.')
      setIsComplete(true)
      onSaved()
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Product could not be saved.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleArchive() {
    if (!product || isArchiving || isSaving) return
    const confirmed = window.confirm(
      `Archive "${product.name}"? It will be hidden from the storefront, while its order references remain intact.`,
    )
    if (!confirmed) return
    setIsArchiving(true)
    setError('')
    try {
      await archiveAdminProduct(product._id)
      setSuccess('Product archived from the storefront.')
      setIsComplete(true)
      onSaved()
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Product could not be archived.')
    } finally {
      setIsArchiving(false)
    }
  }

  return (
    <AdminDialog
      description="Catalog values and variants are validated and saved by the store API."
      onClose={() => void handleClose()}
      title={product ? 'Edit product' : 'Add product'}
      wide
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
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,.85fr)]">
          <section
            className="rounded-2xl border border-[#e9e5dd] bg-white/75 p-4 sm:p-5"
            id="product-image-upload"
          >
            <h3 className="mb-4 flex items-center gap-2 font-display text-lg">
              <Box aria-hidden="true" size={18} /> Product information
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Product name"
                maxLength={160}
                onChange={(event) => {
                  const nextName = event.currentTarget.value
                  setName(nextName)
                  if (!isSlugEdited) setSlug(slugify(nextName))
                }}
                placeholder="e.g. Classic Polo T-Shirt"
                required
                value={name}
              />
              <label className="grid gap-2 text-xs font-medium text-ink-muted">
                Category <span className="text-obsidian">*</span>
                <select
                  className="min-h-12 w-full border border-border bg-white px-4 text-sm text-obsidian outline-none focus:border-obsidian"
                  onChange={(event) => setCategoryId(event.currentTarget.value)}
                  required
                  value={categoryId}
                >
                  <option value="">Select category</option>
                  {categories.filter((category) => category.isActive).map((category) => (
                    <option key={category._id} value={category._id}>{category.name}</option>
                  ))}
                </select>
              </label>
              <Input
                label="Product slug"
                maxLength={180}
                onChange={(event) => {
                  setIsSlugEdited(true)
                  setSlug(slugify(event.currentTarget.value))
                }}
                required
                value={slug}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Price (BDT)"
                  min="0"
                  onChange={(event) => setPrice(event.currentTarget.value)}
                  required
                  step="0.01"
                  type="number"
                  value={price}
                />
                <Input
                  label="Discount price (optional)"
                  min="0"
                  onChange={(event) => setDiscountPrice(event.currentTarget.value)}
                  step="0.01"
                  type="number"
                  value={discountPrice}
                />
              </div>
              <label className="grid gap-2 text-xs font-medium text-ink-muted sm:col-span-2">
                Product description
                <textarea
                  className="min-h-32 w-full border border-border bg-white px-4 py-3 text-sm leading-6 text-obsidian outline-none focus:border-obsidian"
                  maxLength={10000}
                  onChange={(event) => setDescription(event.currentTarget.value)}
                  placeholder="Write a detailed product description…"
                  required
                  value={description}
                />
                <span className="text-right text-[0.65rem] font-normal text-ink-muted">
                  {description.length.toLocaleString()} / 10,000
                </span>
              </label>
            </div>
          </section>

          <div className="grid content-start gap-4">
            <section className="rounded-2xl border border-[#e9e5dd] bg-white/75 p-4 sm:p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-lg">
                <ImagePlus aria-hidden="true" size={18} /> Product images
              </h3>
              <label
                className={`grid min-h-36 cursor-pointer place-items-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${isUploading ? 'border-[#b4a58c] bg-[#f7f4ef]' : 'border-[#d7d0c6] bg-white hover:border-obsidian hover:bg-[#fcfbf9]'}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
              >
                <span className="grid justify-items-center">
                  {isUploading ? (
                    <LoaderCircle aria-hidden="true" className="mb-2 animate-spin" size={25} />
                  ) : (
                    <ImagePlus aria-hidden="true" className="mb-2 text-ink-muted" size={25} />
                  )}
                  <span className="text-xs font-medium">
                    {isUploading ? 'Uploading images…' : 'Drag and drop images here'}
                  </span>
                  <span className="mt-1 text-[0.68rem] text-ink-muted">or click to browse · JPEG, PNG, WebP</span>
                  <span className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-white px-4 text-[0.68rem] font-medium">
                    <Upload aria-hidden="true" size={13} /> Upload images
                  </span>
                </span>
                <input
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={isUploading || isSaving}
                  multiple
                  onChange={(event) => void handleUpload(event)}
                  type="file"
                />
              </label>
              {images.length ? (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {images.map((image, index) => {
                    const uploaded = newUploads.find((asset) => asset.url === image)
                    return (
                      <figure className="group relative aspect-square overflow-hidden rounded-lg bg-[#eeeae3]" key={`${image}-${index}`}>
                        <img alt={`Product image ${index + 1}`} className="h-full w-full object-cover" src={image} />
                        {uploaded && (
                          <button
                            aria-label={`Remove uploaded image ${index + 1}`}
                            className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-white/95 text-red-800 shadow"
                            onClick={() => void removeNewUpload(uploaded)}
                            type="button"
                          >
                            <Trash2 aria-hidden="true" size={13} />
                          </button>
                        )}
                      </figure>
                    )
                  })}
                </div>
              ) : (
                <p
                  aria-live={error === missingImageMessage ? 'assertive' : undefined}
                  className={`mt-2 text-center text-[0.65rem] ${error === missingImageMessage ? 'text-red-800' : 'text-ink-muted'}`}
                  role={error === missingImageMessage ? 'alert' : undefined}
                >
                  {error === missingImageMessage
                    ? missingImageMessage
                    : 'Add at least one product image.'}
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-[#e9e5dd] bg-white/75 p-4 sm:p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-lg">
                <Sparkles aria-hidden="true" size={18} /> Visibility &amp; highlights
              </h3>
              <p className="mb-4 flex items-center gap-2 text-xs">
                <span className={`size-2 rounded-full ${product && !product.isActive ? 'bg-[#a45a4b]' : 'bg-[#57805c]'}`} />
                {product
                  ? product.isActive
                    ? 'Published on the storefront'
                    : 'Hidden from the storefront'
                  : 'Published when this product is created'}
              </p>
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  checked={isFeatured}
                  className="peer sr-only"
                  onChange={(event) => setIsFeatured(event.currentTarget.checked)}
                  type="checkbox"
                />
                <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full bg-[#d6d2cc] transition-colors peer-checked:bg-obsidian after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
                <span>
                  <span className="block text-xs font-semibold">Feature this product</span>
                  <span className="mt-1 block text-[0.65rem] leading-4 text-ink-muted">
                    Highlight it in featured product sections.
                  </span>
                </span>
              </label>
            </section>
          </div>
        </div>

        <section className="rounded-2xl border border-[#e9e5dd] bg-white/75 p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 font-display text-lg">
                <Layers aria-hidden="true" size={18} /> Variants (Color &amp; Size)
              </h3>
              <p className="mt-1 text-xs text-ink-muted">
                {product
                  ? 'Existing SKU stock is preserved; adjust quantities from Inventory.'
                  : 'Add variant options and initial stock. Use Inventory for later adjustments.'}
              </p>
            </div>
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-white px-4 text-xs font-medium transition-colors hover:border-obsidian"
              onClick={() => setVariants((current) => [...current, createVariant()])}
              type="button"
            >
              <Plus aria-hidden="true" size={14} /> Add variant
            </button>
          </div>
          <div className="hidden grid-cols-[1.15fr_1fr_68px_.8fr_.7fr_auto] gap-3 px-3 pb-2 text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-ink-muted sm:grid">
            <span>SKU</span><span>Color</span><span>Swatch</span><span>Size</span><span>Stock</span><span>Action</span>
          </div>
          <div className="space-y-2">
            {variants.map((variant, index) => (
              <div className="grid gap-3 rounded-xl border border-[#e9e5dd] bg-white p-3 sm:grid-cols-[1.15fr_1fr_68px_.8fr_.7fr_auto] sm:items-end" key={variant.key}>
                <Input
                  label="SKU"
                  maxLength={80}
                  onChange={(event) => updateVariant(variant.key, { sku: event.currentTarget.value })}
                  readOnly={variant.isExisting}
                  required
                  value={variant.sku}
                />
                <Input
                  label="Color name"
                  maxLength={60}
                  onChange={(event) => updateVariant(variant.key, { colorName: event.currentTarget.value })}
                  required
                  value={variant.colorName}
                />
                <label className="grid gap-2 text-xs font-medium text-ink-muted sm:gap-2">
                  <span className="sm:sr-only">Swatch</span>
                  <input
                    aria-label={`Color swatch for variant ${index + 1}`}
                    className="h-12 w-full border border-border bg-white p-1 sm:min-h-12"
                    onChange={(event) => updateVariant(variant.key, { colorHex: event.currentTarget.value })}
                    type="color"
                    value={variant.colorHex}
                  />
                </label>
                <Input
                  label="Size"
                  maxLength={30}
                  onChange={(event) => updateVariant(variant.key, { size: event.currentTarget.value })}
                  required
                  value={variant.size}
                />
                <Input
                  label={product ? 'Stock' : 'Initial stock'}
                  min="0"
                  onChange={(event) => updateVariant(variant.key, { stock: Number(event.currentTarget.value) })}
                  readOnly={Boolean(product)}
                  required
                  type="number"
                  value={variant.stock}
                />
                {variant.isExisting ? (
                  <span className="pb-3 text-[0.6rem] text-ink-muted">Keep variant</span>
                ) : variants.length > 1 ? (
                  <button
                    aria-label={`Remove variant ${index + 1}`}
                    className="mb-1 grid size-10 place-items-center rounded-full text-ink-muted hover:bg-red-50 hover:text-red-800"
                    onClick={() => void removeNewVariant(variant.key)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={15} />
                  </button>
                ) : <span />}
              </div>
            ))}
          </div>
        </section>

        <footer className="-mx-4 sticky bottom-[-1rem] z-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#e9e5dd] bg-[#faf9f6]/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:bottom-[-1.25rem] sm:px-6">
          <div>
            {product && canArchive && (
              <button
                className="min-h-10 rounded-full px-4 text-xs font-medium text-red-800 transition-colors hover:bg-red-50 disabled:opacity-50"
                disabled={isArchiving || isSaving}
                onClick={() => void handleArchive()}
                type="button"
              >
                {isArchiving ? 'Archiving…' : 'Archive product'}
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              className="min-h-10 rounded-full border border-border bg-white px-5 text-xs font-medium"
              disabled={isSaving || isUploading || isArchiving}
              onClick={() => void handleClose()}
              type="button"
            >
              {isComplete ? 'Done' : 'Cancel'}
            </button>
            {!isComplete && (
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-obsidian px-5 text-xs font-semibold text-white transition-colors hover:bg-[#34332f] disabled:opacity-60"
                disabled={isSaving || isUploading || isArchiving}
                type="submit"
              >
                {isSaving ? <LoaderCircle aria-hidden="true" className="animate-spin" size={14} /> : <Plus aria-hidden="true" size={15} />}
                {isSaving ? 'Saving…' : product ? 'Save changes' : 'Create product'}
              </button>
            )}
          </div>
        </footer>
      </form>
    </AdminDialog>
  )
}
