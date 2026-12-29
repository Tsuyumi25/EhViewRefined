/**
 * Source nodes the output reuses verbatim; cloning them keeps nested markup and
 * attributes other scripts rely on.
 */
export interface GalleryBindings {
  cover: HTMLImageElement | null
  category: HTMLElement | null
  posted: HTMLElement | null
  rating: HTMLElement | null
  uploader: HTMLElement | null
  pages: HTMLElement | null
  download: HTMLElement | null
  favorited: HTMLElement | null
  note: HTMLElement | null
  selection: HTMLElement | null
  title: HTMLElement
  tags: HTMLElement[]
}

export interface GalleryCoverSnapshot {
  /** As the site declares it, at its own cover scale. */
  height: number
  deferredSource: string | null
}

export interface GalleryTagSnapshot {
  text: string | null
  styled: boolean
  /** Null for a tag the site files under no namespace. */
  namespace: string | null
}

export interface GallerySnapshot {
  gid: string
  href: string
  fresh: string | null
  categoryTone: string | null
  /** Null when the source carries no cover image; the frame can still exist. */
  cover: GalleryCoverSnapshot | null
  /** The site's Cover Scaling setting, 1 at its default 100%. */
  coverScale: number
  frameHeight: number
  frameStyle: string | null
  /** Aligned by index to the tag bindings. */
  tags: readonly GalleryTagSnapshot[]
  tagData: string
  /** Null when the row has no uploader link; Thumbnail has no uploader cell, so this is its only trace. */
  uploader: string | null
  /** Average rating in half-star steps; null when the stars show the user's own rating */
  rating: number | null
  myRating: number | null
  previousGid: string
  nextGid: string
}

export interface ExtendedGallery {
  snapshot: GallerySnapshot
  bindings: GalleryBindings
}
