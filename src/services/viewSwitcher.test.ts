// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import extended from '../../tests/fixtures/native-listing/extended.html?raw'
import { sourceSelector } from './source/extendedAdapter'
import { startViewSwitcher, type ViewSwitcher } from './viewSwitcher'

let switcher: ViewSwitcher | null = null
afterEach(() => {
  switcher?.dispose()
  sessionStorage.clear()
})

function openExtendedPage(): HTMLSelectElement {
  switcher?.dispose()
  document.body.innerHTML = `<div class="searchnav"><select>
    ${['m', 'p', 'l', 'e', 't'].map(mode => `<option value="${mode}"${mode === 'e' ? ' selected' : ''}>${mode}</option>`).join('')}
  </select></div>${extended}`
  switcher = startViewSwitcher({ table: document.querySelector<HTMLTableElement>(sourceSelector) })
  return document.querySelector('select')!
}

function choose(select: HTMLSelectElement, value: string, ours: boolean): void {
  const option = Array.from(select.options).find(candidate =>
    candidate.value === value && (candidate.parentElement !== select) === ours)!
  option.selected = true
  select.dispatchEvent(new Event('change', { bubbles: true }))
}

function shown(select: HTMLSelectElement) {
  const option = select.selectedOptions[0]
  return { value: option.value, ours: option.parentElement !== select }
}

describe('layout menu', () => {
  it('stays on whichever Extended the user chose, also after the page reloads', () => {
    let select = openExtendedPage()
    expect(shown(select)).toEqual({ value: 't', ours: true })

    choose(select, 'e', false)
    select = openExtendedPage()
    expect(shown(select)).toEqual({ value: 'e', ours: false })
    expect(document.querySelector(sourceSelector)?.isConnected).toBe(true)

    choose(select, 'e', true)
    expect(shown(select)).toEqual({ value: 'e', ours: true })
    select = openExtendedPage()
    expect(shown(select)).toEqual({ value: 'e', ours: true })
  })
})
