import { createListingPipeline, type ListingPipeline } from './listingPipeline'
import type { DrawOptions } from './rendering/nativeLayouts'
import {
  decorateModeSelect,
  findModeSelects,
  isModeSelect,
  observeModeSelects,
  syncModeSelect,
  readModeChoice,
  undecorateModeSelect,
} from './modeSelects'
import {
  initialView,
  planModeChange,
  readStoredView,
  storeView,
  type ShownView,
  type ViewStorage,
} from './viewRouting'

export interface ViewSwitcher {
  /** Null on the site's other display modes, where nothing is simulated. */
  readonly presentation: ListingPipeline | null
  dispose(): void
}

export interface ViewSwitcherOptions {
  /** The native Extended table, or null on the site's other display modes. */
  table: HTMLTableElement | null
  root?: ParentNode
  storage?: ViewStorage
  href?: () => string
  navigate?: (url: string) => void
  drawOptions?: () => DrawOptions
}

export function startViewSwitcher(options: ViewSwitcherOptions): ViewSwitcher | null {
  const root = options.root ?? document
  const extended = options.table !== null
  if (!extended && findModeSelects(root).length === 0) return null

  const storage = options.storage ?? window.sessionStorage
  const href = options.href ?? (() => location.href)
  const navigate = options.navigate ?? (url => location.assign(url))
  const presentation = options.table ? createListingPipeline(options.table, options.drawOptions) : null
  let shown = initialView(readStoredView(storage), extended)

  function refresh() {
    for (const select of findModeSelects(root)) {
      decorateModeSelect(select)
      if (extended) syncModeSelect(select, shown)
    }
  }

  function apply(next: ShownView) {
    shown = next
    presentation?.setView(next.view)
    refresh()
  }

  function onChange(event: Event) {
    if (!isModeSelect(event.target)) return
    const transition = planModeChange(readModeChoice(event.target), { extended, href: href() })
    if (transition.kind === 'ignore') return
    if (transition.kind === 'native') {
      // The site's own handler navigates; only its Extended keeps the opt-out.
      storeView(storage, transition.mode === 'e' ? { view: 'e', native: true } : null)
      return
    }
    // Keep the native handler from navigating to a mode the server never saw.
    event.stopPropagation()
    event.stopImmediatePropagation()
    const next: ShownView = { view: transition.view, native: false }
    storeView(storage, next)
    if (transition.kind === 'apply') apply(next)
    else navigate(transition.url)
  }

  apply(shown)
  document.addEventListener('change', onChange, true)
  const stopObserving = observeModeSelects(root, refresh)

  return {
    presentation,
    dispose() {
      stopObserving()
      document.removeEventListener('change', onChange, true)
      for (const select of findModeSelects(root)) undecorateModeSelect(select)
      presentation?.dispose()
    },
  }
}
