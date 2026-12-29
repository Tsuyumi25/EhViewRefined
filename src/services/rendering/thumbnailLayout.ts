import type { ExtendedGallery } from '../gallerySnapshot'
import { copy } from './galleryCompatibility'
import { categoryOf, coverOf, downloadOf, element, postedOf, resize, titleOf } from './galleryFragments'
import { tagAreaOf, type TagOptions } from './tagArea'
import type { NativeItem, NativeLayout } from './nativeLayouts'

const STYLE_ID = 'evr-native-thumbnail-style'

/**
 * Extended responses omit the native Thumbnail page's inline grid rules. The site
 * multiplies the cell widths and the breakpoints by its Cover Scaling setting.
 */
function installNativeThumbnailStyles(doc: Document, scale: number): void {
  let style = doc.getElementById(STYLE_ID)
  if (!style) {
    style = doc.createElement('style')
    style.id = STYLE_ID
    ;(doc.head ?? doc.documentElement).append(style)
  }
  const px = (value: number) => `${Math.round(value * scale)}px`
  style.textContent = `
@supports (display: grid) {
  .gld { display: grid; grid-template-columns: repeat(5, 1fr); }
  .gl1t { min-width: ${px(250)}; max-width: ${px(400)}; }
  @media screen and (max-width: ${px(1360)}) { .gld { grid-template-columns: repeat(4, 1fr); } }
  @media screen and (max-width: ${px(1090)}) { .gld { grid-template-columns: repeat(3, 1fr); } }
  @media screen and (max-width: ${px(820)}) { .gld { grid-template-columns: repeat(2, 1fr); } }
}`
}

function favouritePanel(doc: Document, gallery: ExtendedGallery): HTMLElement | null {
  const { favorited, selection } = gallery.bindings
  if (!favorited && !selection) return null
  const holder = element(doc, 'div', 'glft')
  const date = element(doc, 'div')
  if (favorited) date.append(...copy(favorited).childNodes)
  const select = element(doc, 'div')
  if (selection) select.append(...copy(selection).childNodes)
  holder.append(date, select)
  return holder
}

function thumbnailItem(doc: Document, gallery: ExtendedGallery, tagOptions: TagOptions, coverScale: number): NativeItem {
  const { snapshot, bindings } = gallery
  const ratio = coverScale / snapshot.coverScale
  const card = element(doc, 'div', 'gl1t')
  if (snapshot.fresh !== null) card.setAttribute('data-new', snapshot.fresh)
  card.append(titleOf(doc, gallery, 'gl4t glname glink'))

  const frame = element(doc, 'div', 'gl3t')
  if (snapshot.frameStyle) frame.setAttribute('style', snapshot.frameStyle)
  resize(frame, ratio)
  const link = element(doc, 'a')
  link.setAttribute('href', snapshot.href)
  const cover = coverOf(gallery)
  if (cover) {
    resize(cover, ratio)
    link.append(cover)
  }
  frame.append(link)
  card.append(frame)

  // The site draws this row only for a gallery with tags to show
  const tags = tagAreaOf(gallery, 'styled', tagOptions)
  if (tags.length > 0) {
    const row = element(doc, 'div', 'gl6t')
    row.append(...tags)
    card.append(row)
  }

  const footer = element(doc, 'div', 'gl5t')
  const left = element(doc, 'div')
  const category = categoryOf(gallery, 'cs')
  if (category) left.append(category)
  const posted = postedOf(gallery, `posted_${snapshot.gid}`)
  if (posted) left.append(posted)
  const right = element(doc, 'div')
  if (bindings.rating) right.append(copy(bindings.rating))
  right.append(bindings.pages ? copy(bindings.pages) : element(doc, 'div'))
  right.append(downloadOf(doc, gallery))
  footer.append(left, right)
  card.append(footer)

  const favourite = favouritePanel(doc, gallery)
  if (favourite) card.append(favourite)
  if (bindings.note) card.append(copy(bindings.note))
  return { node: card, hover: null }
}

export const thumbnailLayout: NativeLayout = {
  root: { tag: 'div', className: 'itg gld' },
  prepare: installNativeThumbnailStyles,
  renderItem: thumbnailItem,
}
