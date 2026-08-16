import type { NextApiRequest, NextApiResponse } from 'next'
import { requireAdminApi } from '@/lib/auth'
import { createServiceRoleClient } from '@/lib/supabaseServer'

function sanitizeSpecifications(specifications: unknown) {
  if (!Array.isArray(specifications)) {
    return []
  }

  return specifications
    .map((item) => {
      if (!item || typeof item !== 'object') {
        return null
      }

      const key = String((item as { key?: string }).key || '').trim()
      const value = String((item as { value?: string }).value || '').trim()

      if (!key || !value) {
        return null
      }

      return { key, value }
    })
    .filter(Boolean)
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await requireAdminApi(req, res)
  if (!user) {
    return
  }

  const supabase = createServiceRoleClient()

  if (req.method === 'POST') {
    const body = req.body || {}

    if (!body.name || !body.slug || Number.isNaN(Number(body.price))) {
      res.status(400).json({ error: 'name, slug and price are required' })
      return
    }

    const payload = {
      name: String(body.name).trim(),
      slug: String(body.slug).trim(),
      description: body.description ? String(body.description) : null,
      specifications: sanitizeSpecifications(body.specifications),
      price: Number(body.price),
      currency: body.currency ? String(body.currency).trim() : 'INR',
      category_id: body.category_id ? Number(body.category_id) : null,
      brand: body.brand ? String(body.brand).trim() : null,
      condition: body.condition ? String(body.condition).trim() : null,
      warranty: body.warranty ? String(body.warranty).trim() : null,
      stock_quantity: body.stock_quantity === null || body.stock_quantity === undefined ? null : Number(body.stock_quantity),
      stock_status: body.stock_status || 'unknown',
      is_featured: Boolean(body.is_featured),
      is_active: body.is_active !== false,
      is_bestseller: Boolean(body.is_bestseller),
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await supabase.from('products').insert(payload).select('id,name,slug').single()

    if (error) {
      res.status(400).json({ error: error.message })
      return
    }

    res.status(201).json({ product: data })
    return
  }

  res.setHeader('Allow', 'POST')
  res.status(405).json({ error: 'Method not allowed' })
}
