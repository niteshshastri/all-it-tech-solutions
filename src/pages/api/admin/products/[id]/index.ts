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

  const id = Number(req.query.id)

  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Invalid product id' })
    return
  }

  const supabase = createServiceRoleClient()

  if (req.method === 'PUT') {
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

    const { data, error } = await supabase.from('products').update(payload).eq('id', id).select('id').single()

    if (error) {
      res.status(400).json({ error: error.message })
      return
    }

    res.status(200).json({ product: data })
    return
  }

  if (req.method === 'PATCH') {
    const action = req.body?.action

    if (!action) {
      res.status(400).json({ error: 'Missing action' })
      return
    }

    if (action === 'toggleFeatured') {
      const { data: current } = await supabase.from('products').select('is_featured').eq('id', id).single()
      const { error } = await supabase
        .from('products')
        .update({ is_featured: !current?.is_featured, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) {
        res.status(400).json({ error: error.message })
        return
      }
      res.status(200).json({ ok: true })
      return
    }

    if (action === 'toggleBestseller') {
      const { data: current } = await supabase.from('products').select('is_bestseller').eq('id', id).single()
      const { error } = await supabase
        .from('products')
        .update({ is_bestseller: !current?.is_bestseller, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) {
        res.status(400).json({ error: error.message })
        return
      }
      res.status(200).json({ ok: true })
      return
    }

    if (action === 'archive') {
      const { error } = await supabase
        .from('products')
        .update({ archived_at: new Date().toISOString(), is_active: false, updated_at: new Date().toISOString() })
        .eq('id', id)

      if (error) {
        res.status(400).json({ error: error.message })
        return
      }

      res.status(200).json({ ok: true })
      return
    }

    res.status(400).json({ error: 'Unsupported action' })
    return
  }

  res.setHeader('Allow', 'PUT,PATCH')
  res.status(405).json({ error: 'Method not allowed' })
}
