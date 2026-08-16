import type { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ error: 'Missing Authorization header' })

    const token = authHeader.replace('Bearer ', '')
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token)
    if (userError || !userData?.user) return res.status(401).json({ error: 'Invalid token' })

    const { order_id } = req.query
    const { payment_record_id, verify } = req.body

    // Check admin role
    const { data: profileData } = await supabaseAdmin.from('profiles').select('role_id').eq('id', userData.user.id).single()
    const { data: roleData } = await supabaseAdmin.from('roles').select('name').eq('id', profileData?.role_id).single()
    const isAdmin = roleData?.name === 'admin'
    if (!isAdmin) return res.status(403).json({ error: 'Admin access required' })

    // Verify payment
    if (verify) {
      // Update payment_records.status and orders.payment_status
      const { error: upd1 } = await supabaseAdmin.from('payment_records').update({ status: 'verified' }).eq('id', payment_record_id)
      const { error: upd2 } = await supabaseAdmin.from('orders').update({ payment_status: 'paid' }).eq('id', order_id)
      if (upd1 || upd2) return res.status(500).json({ error: 'Could not update payment status' })

      return res.status(200).json({ success: true })
    }

    return res.status(400).json({ error: 'No action performed' })
  } catch (err: any) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
