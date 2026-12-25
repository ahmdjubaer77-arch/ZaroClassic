import { ChevronDown, ChevronUp, X, ZoomIn } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { StorefrontProduct } from '../../lib/storefrontApi'

type ProductGalleryProps = {
  description: string
  images: StorefrontProduct['images']
  productName: string
}

export function ProductGallery({
  description,
  images,
  productName,
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomImage, setZoomImage] =
    useState<StorefrontProduct['images'][number] | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const zoomDialog = useRef<HTMLDialogElement>(null)
  const activeImage = images[activeIndex]

  function showPreviousImage() {
    setActiveIndex((index) => (index - 1 + images.length) % images.length)
  }

  function showNextImage() {
    setActiveIndex((index) => (index + 1) % images.length)
  }

  useEffect(() => {
    const dialog = zoomDialog.current

    if (!dialog) return
    if (zoomImage && !dialog.open) dialog.showModal()
    if (!zoomImage && dialog.open) dialog.close()
  }, [zoomImage])

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (images.length < 2 || isPaused || zoomImage || prefersReducedMotion) {
      return
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % images.length)
    }, 4500)

    return () => window.clearInterval(intervalId)
  }, [images.length, isPaused, zoomImage])

  return (
    <div className="space-y-5">
      <div
        className="grid gap-3 md:grid-cols-[5.5rem_minmax(0,1fr)]"
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsPaused(false)
          }
        }}
        onFocusCapture={() => setIsPaused(true)}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="order-2 flex gap-2 overflow-x-auto md:order-1 md:h-full md:flex-col md:items-center md:justify-between md:overflow-visible">
          <button
            aria-label="Show previous product image"
            className="glass-icon-button hidden size-8 shrink-0 items-center justify-center text-obsidian md:inline-flex"
            onClick={showPreviousImage}
            type="button"
          >
            <ChevronUp aria-hidden="true" size={16} />
          </button>
          <div className="flex gap-2 overflow-x-auto md:flex-col md:overflow-y-auto">
            {images.map((image, index) => (
              <button
                aria-label={`View image ${index + 1} of ${productName}`}
                aria-pressed={activeIndex === index}
                className={`size-[4.5rem] shrink-0 overflow-hidden rounded-xl border transition-colors md:size-[5.25rem] ${
                  activeIndex === index ? 'border-obsidian' : 'border-transparent'
                }`}
                key={image.src}
                onClick={() => setActiveIndex(index)}
                type="button"
              >
                <img
                  alt=""
                  className="size-full object-cover"
                  loading="lazy"
                  src={image.src}
                />
              </button>
            ))}
          </div>
          <button
            aria-label="Show next product image"
            className="glass-icon-button hidden size-8 shrink-0 items-center justify-center text-obsidian md:inline-flex"
            onClick={showNextImage}
            type="button"
          >
            <ChevronDown aria-hidden="true" size={16} />
          </button>
        </div>

        <div className="group relative order-1 overflow-hidden rounded-2xl bg-[#eee8de] md:order-2">
          <button
            aria-label={`Zoom in on ${activeImage.alt}`}
            className="block aspect-[4/5] w-full cursor-zoom-in overflow-hidden"
            onClick={() => setZoomImage(activeImage)}
            type="button"
          >
            <img
              alt={activeImage.alt}
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
              fetchPriority="high"
              src={activeImage.src}
            />
          </button>
          <span className="glass-icon-button pointer-events-none absolute right-4 top-4 inline-flex size-10 items-center justify-center text-obsidian">
            <ZoomIn size={17} strokeWidth={1.6} />
          </span>
          <div
            aria-label="Product image selection"
            className="glass-panel absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-2.5 py-1.5"
            role="group"
          >
            {images.map((image, index) => (
              <button
                aria-label={`Show product image ${index + 1}`}
                aria-pressed={activeIndex === index}
                className={`h-1.5 rounded-full transition-all ${
                  activeIndex === index
                    ? 'w-4 bg-obsidian'
                    : 'w-1.5 bg-obsidian/35 hover:bg-obsidian/65'
                }`}
                key={image.src}
                onClick={() => setActiveIndex(index)}
                type="button"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-border/80 pt-4 md:pl-[6.25rem]">
        <p className="mb-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
          About this piece
        </p>
        <p className="max-w-2xl text-sm leading-7 text-ink-muted">
          {description}
        </p>
      </div>

      <dialog
        aria-label={`${productName} image zoom`}
        className="fixed inset-0 m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-5xl rounded-3xl border-0 bg-obsidian p-2 text-ivory shadow-2xl backdrop:bg-obsidian/80 sm:p-4"
        onCancel={(event) => {
          event.preventDefault()
          setZoomImage(null)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setZoomImage(null)
        }}
        ref={zoomDialog}
      >
        {zoomImage && (
          <div className="relative flex max-h-[88vh] items-center justify-center">
            <img
              alt={zoomImage.alt}
              className="max-h-[86vh] max-w-full object-contain"
              src={zoomImage.src}
            />
            <button
              aria-label="Close image zoom"
              className="glass-icon-button absolute right-2 top-2 inline-flex size-10 items-center justify-center text-obsidian"
              onClick={() => setZoomImage(null)}
              type="button"
            >
              <X aria-hidden="true" size={20} />
            </button>
          </div>
        )}
      </dialog>
    </div>
  )
}
