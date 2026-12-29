import { listViews, type ListView } from './listingModes'

export const simulatedPrefix = 'evr-'
export const storageKey = 'ehe:view'
const inlineSetParameter = 'inline_set'
const nativeExtendedMode = 'dm_e'

export type ModeChoice = { kind: 'simulated'; view: ListView } | { kind: 'native'; mode: ListView }

export interface ShownView {
  view: ListView
  /** Chosen through the site's own Extended option, so the menu stays there instead of moving to ours */
  native: boolean
}

export type ViewTransition =
  | { kind: 'ignore' }
  | { kind: 'native'; mode: ListView }
  | { kind: 'apply'; view: ListView }
  | { kind: 'navigate'; view: ListView; url: string }

export interface ViewStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function isListView(value: string): value is ListView {
  return (listViews as readonly string[]).includes(value)
}

export function parseModeValue(value: string): ModeChoice | null {
  if (value.startsWith(simulatedPrefix)) {
    const view = value.slice(simulatedPrefix.length)
    return isListView(view) ? { kind: 'simulated', view } : null
  }
  return isListView(value) ? { kind: 'native', mode: value } : null
}

export function nativeExtendedUrl(href: string): string {
  const url = new URL(href)
  url.searchParams.set(inlineSetParameter, nativeExtendedMode)
  return url.toString()
}

export function planModeChange(
  value: string,
  context: { extended: boolean; href: string },
): ViewTransition {
  const choice = parseModeValue(value)
  if (!choice) return { kind: 'ignore' }
  if (choice.kind === 'native') return { kind: 'native', mode: choice.mode }
  if (context.extended) return { kind: 'apply', view: choice.view }
  return { kind: 'navigate', view: choice.view, url: nativeExtendedUrl(context.href) }
}

/** A fresh Extended page opens in Thumbnail; only a stored choice overrides it. */
export function initialView(stored: ShownView | null, extended: boolean): ShownView {
  if (!extended) return { view: 'e', native: false }
  return stored ?? { view: 't', native: false }
}

export function readStoredView(storage: ViewStorage): ShownView | null {
  const choice = parseModeValue(storage.getItem(storageKey) ?? '')
  if (!choice) return null
  return choice.kind === 'simulated'
    ? { view: choice.view, native: false }
    // Up to 0.1.2 every view was stored without the prefix
    : { view: choice.mode, native: choice.mode === 'e' }
}

export function storeView(storage: ViewStorage, shown: ShownView | null): void {
  if (shown === null) storage.removeItem(storageKey)
  else storage.setItem(storageKey, shown.native ? shown.view : `${simulatedPrefix}${shown.view}`)
}
