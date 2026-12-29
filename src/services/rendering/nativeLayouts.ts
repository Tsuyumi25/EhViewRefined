import type { ExtendedGallery } from '../gallerySnapshot'
import type { NativeView } from '../listingModes'
import type { TagOptions } from './tagArea'
import { compactLayout, minimalLayout, minimalPlusLayout } from './tableLayout'
import { thumbnailLayout } from './thumbnailLayout'

export interface NativeItem {
  node: HTMLElement
  hover: HTMLElement | null
}

export interface DrawOptions extends TagOptions {
  /** Size of Thumbnail covers, 1 being the site's default; without it they follow the site's Cover Scaling. */
  coverScale?: number
}

export interface NativeLayout {
  root: { tag: 'table' | 'div'; className: string }
  createContainer?: (root: HTMLElement) => HTMLElement
  /** Runs once a listing, before its first item goes in. */
  prepare?: (doc: Document, coverScale: number) => void
  renderItem: (doc: Document, gallery: ExtendedGallery, tags: TagOptions, coverScale: number) => NativeItem
}

export const nativeLayouts: Record<NativeView, NativeLayout> = {
  m: minimalLayout,
  p: minimalPlusLayout,
  l: compactLayout,
  t: thumbnailLayout,
}
