import type { ExtendedGallery } from '../gallerySnapshot'
import type { NativeView } from '../listingModes'
import { insertItems } from './galleryCompatibility'
import { createItemStrip, type ItemStrip } from './itemStrip'
import { nativeLayouts, type DrawOptions } from './nativeLayouts'
import { installTagAreaStyles } from './tagArea'

export interface NativeListing {
  /** The listing root the site's own stylesheet and scripts expect. */
  readonly element: HTMLElement
  readonly strip: ItemStrip
  /** Null until the first gallery tells what the site is set to. */
  readonly coverScale: number | null
  /** Draws the galleries not drawn yet and inserts them in one go; returns how many were new. */
  append(galleries: readonly ExtendedGallery[]): number
}

export function createNativeListing(doc: Document, view: NativeView, options: DrawOptions): NativeListing {
  const layout = nativeLayouts[view]
  installTagAreaStyles(doc)
  const root = doc.createElement(layout.root.tag)
  root.className = layout.root.className
  root.setAttribute('data-evr-view', view)
  const container = layout.createContainer?.(root) ?? root
  const seen = new Set<string>()
  const strip = createItemStrip()
  let coverScale: number | null = null

  function render(gallery: ExtendedGallery, scale: number): HTMLElement {
    const { snapshot } = gallery
    const item = layout.renderItem(doc, gallery, options, scale)
    item.node.setAttribute('data-evr-tags', snapshot.tagData)
    if (snapshot.uploader !== null) item.node.setAttribute('data-evr-uploader', snapshot.uploader)
    if (snapshot.rating !== null) item.node.setAttribute('data-evr-rating', String(snapshot.rating))
    if (snapshot.myRating !== null) item.node.setAttribute('data-evr-my-rating', String(snapshot.myRating))
    if (item.hover) {
      item.hover.setAttribute(
        'onmouseover',
        `show_image_pane(${snapshot.gid});preload_pane_image(${snapshot.previousGid},${snapshot.nextGid})`,
      )
      item.hover.setAttribute('onmouseout', 'hide_image_pane()')
    }
    return item.node
  }

  return {
    element: root,
    strip,
    get coverScale() {
      return coverScale
    },
    append(galleries) {
      if (!galleries.length) return 0
      if (coverScale === null) {
        coverScale = options.coverScale ?? galleries[0].snapshot.coverScale
        layout.prepare?.(doc, coverScale)
      }
      const nodes: HTMLElement[] = []
      for (const gallery of galleries) {
        if (seen.has(gallery.snapshot.gid)) continue
        seen.add(gallery.snapshot.gid)
        nodes.push(render(gallery, coverScale))
      }
      if (!nodes.length) return 0
      // Parked before they arrive, so a batch landing under a hidden tail is never drawn for a frame
      for (const node of nodes) strip.push(node)
      insertItems(container, nodes)
      return nodes.length
    },
  }
}
