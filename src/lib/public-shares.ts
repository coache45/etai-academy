/**
 * Shared certificates and answers, read one at a time by their link.
 * Server-only (service-role client).
 */
import { createAdminClient } from '@/lib/supabase/admin'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function getCert(id: string) {
  if (!UUID_RE.test(id)) return null
  const { data } = await createAdminClient()
    .from('cert_shares')
    .select('id, label, emoji, learner_name, awarded_at')
    .eq('id', id)
    .maybeSingle()
  return data
}

export async function getShare(id: string) {
  if (!UUID_RE.test(id)) return null
  const { data } = await createAdminClient()
    .from('shares')
    .select('id, question, answer, created_at')
    .eq('id', id)
    .maybeSingle()
  return data
}
