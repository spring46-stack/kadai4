import { createClient } from '@supabase/supabase-js'
import { getJapanStartOfDay, runCleanupRpc } from './cleanup.ts'

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL?.trim()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured.',
    )
  }

  const parsedUrl = new URL(supabaseUrl)
  if (!['https:', 'http:'].includes(parsedUrl.protocol)) {
    throw new Error('SUPABASE_URL must use HTTP or HTTPS.')
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
  const cutoff = getJapanStartOfDay()

  console.info(`Deleting cards created before ${cutoff}.`)
  const result = await runCleanupRpc(
    (args) => supabase.rpc('cleanup_expired_business_cards', args),
    cutoff,
  )

  console.info(
    `Cleanup complete: ${result.deleted_user_count} users and ${result.deleted_user_skill_count} user_skill records deleted.`,
  )
}

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : 'An unexpected error occurred.'
  console.error(`Daily card cleanup failed: ${message}`)
  process.exitCode = 1
})
