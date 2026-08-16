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
    const { cart, shipping_address, shipping = 0, customer_name, customer_phone } = req.body
    if (!cart || !Array.isArray(cart)) return res.status(400).json({ error: 'Invalid cart format' })

    // Call the DB function create_order
    const rpcPayload = {
      cart: JSON.stringify(cart),
      customer_id: user.id,
      customer_name: customer_name || user.user_metadata?.full_name || user.email,
      customer_phone: customer_phone || null,
      customer_email: user.email,
      shipping_address: JSON.stringify(shipping_address || {}),
      shipping: shipping
    }

    const { data, error } = await supabaseAdmin.rpc('create_order', rpcPayload)
    if (error) {
      console.error('create_order rpc error', error)
      return res.status(400).json({ error: error.message })
    }

    return res.status(200).json({ success: true, order: data })
  } catch (err: any) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
