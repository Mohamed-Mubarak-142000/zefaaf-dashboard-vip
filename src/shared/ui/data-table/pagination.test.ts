import { describe, expect, it } from 'vitest'

import { getPageItems } from './pagination'

describe('getPageItems', () => {
  it('lists every page when there are few', () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('collapses the middle around the current page', () => {
    expect(getPageItems(1, 8)).toEqual([1, 2, 'gap', 8])
    expect(getPageItems(5, 10)).toEqual([1, 'gap', 4, 5, 6, 'gap', 10])
    expect(getPageItems(10, 10)).toEqual([1, 'gap', 9, 10])
  })
})
