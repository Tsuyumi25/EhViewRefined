import type { ExtendedGallery } from '../gallerySnapshot'
import { copy } from './galleryCompatibility'

export function element(doc: Document, tag: string, className?: string): HTMLElement {
  const node = doc.createElement(tag)
  if (className) node.className = className
  return node
}

interface PaneCover {
  image: HTMLImageElement | null
  height: number
}

/** The cover at the size the Extended listing gives it, which Thumbnail shares. */
export function coverOf(gallery: ExtendedGallery): HTMLImageElement | null {
  const { cover } = gallery.snapshot
  const source = gallery.bindings.cover
  if (!cover || !source) return null
  const image = copy(source)
  if (cover.deferredSource) {
    image.setAttribute('src', cover.deferredSource)
    image.removeAttribute('data-src')
  }
  return image
}

/** The site writes a cover's size and crop in pixels, already at its own scale. */
export function resize(node: HTMLElement, ratio: number): void {
  if (ratio === 1) return
  for (const property of ['width', 'height', 'top']) {
    const value = Number.parseFloat(node.style.getPropertyValue(property))
    if (value) node.style.setProperty(property, `${Math.round(value * ratio)}px`)
  }
}

/** The cover in the pane shown on hover, which the site's Cover Scaling leaves alone. */
export function paneCoverOf(gallery: ExtendedGallery): PaneCover {
  const { cover, coverScale, frameHeight } = gallery.snapshot
  const image = coverOf(gallery)
  if (image) resize(image, 1 / coverScale)
  return { image, height: Math.round((cover?.height || frameHeight) / coverScale) }
}

export function categoryOf(gallery: ExtendedGallery, className: string): HTMLElement | null {
  const source = gallery.bindings.category
  if (!source) return null
  const clone = copy(source)
  const tone = gallery.snapshot.categoryTone
  clone.className = tone ? `${className} ${tone}` : className
  return clone
}

export function postedOf(gallery: ExtendedGallery, id: string): HTMLElement | null {
  const source = gallery.bindings.posted
  if (!source) return null
  const clone = copy(source)
  clone.id = id
  return clone
}

export function downloadOf(doc: Document, gallery: ExtendedGallery): HTMLElement {
  const source = gallery.bindings.download
  return source ? copy(source) : element(doc, 'div', 'gldown')
}

export function titleOf(doc: Document, gallery: ExtendedGallery, className: string): HTMLElement {
  const link = element(doc, 'a')
  link.setAttribute('href', gallery.snapshot.href)
  const title = copy(gallery.bindings.title)
  title.className = className
  link.append(title)
  return link
}
