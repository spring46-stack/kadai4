export type CleanupResult = {
  deleted_user_skill_count: number
  deleted_user_count: number
}

type CleanupResponse = {
  data: CleanupResult[] | null
  error: { message: string } | null
}

export function getJapanStartOfDay(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const part = (type: 'year' | 'month' | 'day') => {
    const value = parts.find((item) => item.type === type)?.value
    if (!value) {
      throw new Error(`Could not determine the Japan date part: ${type}`)
    }
    return value
  }

  return new Date(
    `${part('year')}-${part('month')}-${part('day')}T00:00:00+09:00`,
  ).toISOString()
}

export async function runCleanupRpc(
  invoke: (args: { p_cutoff: string }) => PromiseLike<CleanupResponse>,
  cutoff: string,
): Promise<CleanupResult> {
  const { data, error } = await invoke({ p_cutoff: cutoff })
  if (error) {
    throw new Error(`Card cleanup failed: ${error.message}`)
  }

  const result = data?.[0]
  if (!result) {
    throw new Error('Card cleanup returned no deletion summary.')
  }

  return result
}
