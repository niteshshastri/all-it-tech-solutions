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

  const orderId = Number(req.query.id)
  const paymentRecordId = Number(req.body?.payment_record_id)

  if (Number.isNaN(orderId) || Number.isNaN(paymentRecordId)) {
    res.status(400).json({ error: 'Valid order id and payment_record_id are required' })
    return
  }

  const supabase = createServiceRoleClient()

  const { data: record, error: recordError } = await supabase
    .from('payment_records')
    .select('id,order_id,status')
    .eq('id', paymentRecordId)
    .eq('order_id', orderId)
    .single()

  if (recordError || !record) {
    res.status(404).json({ error: 'Payment record not found' })
    return
  }

  const { error: paymentError } = await supabase
    .from('payment_records')
    .update({ status: 'verified' })
    .eq('id', paymentRecordId)

  if (paymentError) {
    res.status(400).json({ error: paymentError.message })
    return
  }

  const { error: orderError } = await supabase
    .from('orders')
    .update({ payment_status: 'paid' })
    .eq('id', orderId)

  if (orderError) {
    res.status(400).json({ error: orderError.message })
    return
  }

  res.status(200).json({ message: 'Payment verified and order marked as paid' })
}
