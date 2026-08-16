import type { NextApiRequest, NextApiResponse } from 'next'
import { getAuthenticatedUser } from '@/lib/auth'
import { createServiceRoleClient } from '@/lib/supabaseServer'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const user = await getAuthenticatedUser(req)

  if (!user) {
    res.status(401).json({ error: 'Authentication required' })
    return
  }

  const orderId = Number(req.body?.order_id)
  const upiTxnRef = String(req.body?.upi_txn_ref || '').trim()

  if (Number.isNaN(orderId) || !upiTxnRef) {
    res.status(400).json({ error: 'order_id and upi_txn_ref are required' })
    return
  }

  const supabase = createServiceRoleClient()
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id,total,currency,customer_id')
    .eq('id', orderId)
    .single()

  if (orderError || !order) {
    res.status(404).json({ error: 'Order not found' })
    return
  }

  if (order.customer_id !== user.id) {
    res.status(403).json({ error: 'Cannot submit payment for this order' })
    return
  }

  const { error } = await supabase.from('payment_records').insert({
    order_id: orderId,
    method: 'upi',
    upi_txn_ref: upiTxnRef,
    amount: order.total,
    status: 'pending_verification',
  })

  if (error) {
    res.status(400).json({ error: error.message })
    return
  }

  res.status(201).json({ message: 'Payment reference submitted for verification' })
}
