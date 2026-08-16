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

    const user = userData.user
    const { order_id, upi_id, upi_txn_ref, amount } = req.body
    if (!order_id || !upi_txn_ref) return res.status(400).json({ error: 'Missing parameters' })

    // Ensure the order belongs to the user
    const { data: orderData, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('id, customer_id')
      .eq('id', order_id)
      .single()

    if (orderError || !orderData) return res.status(404).json({ error: 'Order not found' })
    if (orderData.customer_id !== user.id) return res.status(403).json({ error: 'Not authorized for this order' })

    const { data, error } = await supabaseAdmin.from('payment_records').insert([
      {
        order_id,
        method: 'UPI',
        upi_id: upi_id || null,
        upi_txn_ref,
        amount: amount || null,
        status: 'pending_verification'
      }
    ])

    if (error) {
      console.error('payment_records insert error', error)
      return res.status(500).json({ error: 'Could not record payment' })
    }

    return res.status(200).json({ success: true, payment: data })
  } catch (err: any) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
