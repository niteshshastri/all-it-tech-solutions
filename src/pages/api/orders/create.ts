import type { NextApiRequest, NextApiResponse } from 'next'
import { getAuthenticatedUser } from '@/lib/auth'
import { createServiceRoleClient } from '@/lib/supabaseServer'

type CartItem = {
  product_id: number
  quantity: number
}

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

  const cartItems = Array.isArray(req.body?.cartItems) ? (req.body.cartItems as CartItem[]) : []

  if (cartItems.length === 0) {
    res.status(400).json({ error: 'cartItems are required' })
    return
  }

  const validatedItems = cartItems
    .map((item) => ({
      product_id: Number(item.product_id),
      quantity: Number(item.quantity),
    }))
    .filter((item) => Number.isInteger(item.product_id) && Number.isInteger(item.quantity) && item.quantity > 0)

  if (validatedItems.length !== cartItems.length) {
    res.status(400).json({ error: 'Invalid cart items' })
    return
  }

  const shipping = req.body?.shipping || {}
  const supabase = createServiceRoleClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('id,email,full_name,phone')
    .eq('id', user.id)
    .single()

  const { data, error } = await supabase.rpc('create_order_with_stock', {
    p_customer_id: user.id,
    p_customer_name: String(shipping.name || profile?.full_name || '').trim(),
    p_customer_phone: String(shipping.phone || profile?.phone || '').trim(),
    p_customer_email: String(shipping.email || profile?.email || user.email || '').trim(),
    p_shipping_address: shipping,
    p_items: validatedItems,
    p_currency: String(req.body?.currency || 'INR'),
  })

  if (error || !data || data.length === 0) {
    res.status(400).json({ error: error?.message || 'Unable to create order' })
    return
  }

  res.status(201).json({
    order_id: data[0].order_id,
    order_number: data[0].order_number,
    total: data[0].total,
  })
}
