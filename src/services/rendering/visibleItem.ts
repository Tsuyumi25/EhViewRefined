import type { ItemStrip } from './itemStrip'

export function rendered(node: HTMLElement | undefined): node is HTMLElement {
  return !!node && node.getClientRects().length > 0
}

/** The first drawn item the reader can see, or null when they are past the listing. */
export function visibleIndex(strip: ItemStrip): number | null {
  for (let index = strip.start; index < strip.end; index++) {
    const node = strip.nodeAt(index)
    if (rendered(node) && node.getBoundingClientRect().bottom > 0) return index
  }
  return null
}
