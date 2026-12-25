import { describe, expect, it, vi } from 'vitest'
import { getJapanStartOfDay, runCleanupRpc } from './cleanup'

describe('card cleanup batch', () => {
  it('calculates the start of the current day in Japan', () => {
    expect(getJapanStartOfDay(new Date('2026-12-24T16:30:00.000Z'))).toBe(
      '2026-12-24T15:00:00.000Z',
    )
  })

  it('calls the cleanup function and returns its deletion counts', async () => {
    const invoke = vi.fn().mockResolvedValue({
      data: [
        {
          deleted_user_skill_count: 2,
          deleted_user_count: 1,
        },
      ],
      error: null,
    })

    await expect(runCleanupRpc(invoke, '2026-12-24T15:00:00.000Z')).resolves.toEqual(
      {
        deleted_user_skill_count: 2,
        deleted_user_count: 1,
      },
    )
    expect(invoke).toHaveBeenCalledWith({
      p_cutoff: '2026-12-24T15:00:00.000Z',
    })
  })

  it('surfaces database errors', async () => {
    const invoke = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'permission denied' },
    })

    await expect(runCleanupRpc(invoke, '2026-12-24T15:00:00.000Z')).rejects.toThrow(
      'Card cleanup failed: permission denied',
    )
  })
})
