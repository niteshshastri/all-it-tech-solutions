import type { NextApiRequest, NextApiResponse } from 'next'
import { requireAdminApi } from '@/lib/auth'
import { createServiceRoleClient } from '@/lib/supabaseServer'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await requireAdminApi(req, res)
  if (!user) {
    return
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const email = String(req.body?.email || '').trim().toLowerCase()

  if (!email) {
    res.status(400).json({ error: 'email is required' })
    return
  }

  const supabase = createServiceRoleClient()

  const { data: role, error: roleError } = await supabase.from('roles').select('id').eq('name', 'admin').single()

  if (roleError || !role) {
    res.status(500).json({ error: 'Admin role missing. Run seed scripts first.' })
    return
  }

  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/admin`
  const { data: invited, error: inviteError } = await supabase.auth.admin.inviteUserByEmail(email, { redirectTo })

  if (inviteError) {
    res.status(400).json({ error: inviteError.message })
    return
  }

  if (invited.user?.id) {
    const { error: profileError } = await supabase.from('profiles').upsert(
      {
        id: invited.user.id,
        email,
        role_id: role.id,
      },
      { onConflict: 'id' }
    )

    if (profileError) {
      res.status(400).json({ error: profileError.message })
      return
    }
  }

  res.status(200).json({ message: 'Invite sent', userId: invited.user?.id ?? null })
}
