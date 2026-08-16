import type { NextApiRequest, NextApiResponse } from 'next'
import { requireAdminApi } from '@/lib/auth'
import { createServiceRoleClient } from '@/lib/supabaseServer'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await requireAdminApi(req, res)
  if (!user) {
    return
  }

  const supabase = createServiceRoleClient()

  if (req.method === 'POST') {
    const { name, slug, description } = req.body || {}

    if (!name || !slug) {
      res.status(400).json({ error: 'name and slug are required' })
      return
    }

    const { error } = await supabase.from('categories').insert({
      name: String(name).trim(),
      slug: String(slug).trim(),
      description: description ? String(description) : null,
      is_active: true,
    })

    if (error) {
      res.status(400).json({ error: error.message })
      return
    }

    res.status(201).json({ ok: true })
    return
  }

  if (req.method === 'PUT') {
    const { id, name, slug, description } = req.body || {}

    if (!id || !name || !slug) {
      res.status(400).json({ error: 'id, name and slug are required' })
      return
    }

    const { error } = await supabase
      .from('categories')
      .update({
        name: String(name).trim(),
        slug: String(slug).trim(),
        description: description ? String(description) : null,
      })
      .eq('id', Number(id))

    if (error) {
      res.status(400).json({ error: error.message })
      return
    }

    res.status(200).json({ ok: true })
    return
  }

  if (req.method === 'PATCH') {
    const { id, action } = req.body || {}

    if (!id || !action) {
      res.status(400).json({ error: 'id and action are required' })
      return
    }

    if (action === 'toggleActive') {
      const { data: row } = await supabase.from('categories').select('is_active').eq('id', Number(id)).single()
      const { error } = await supabase
        .from('categories')
        .update({ is_active: !row?.is_active })
        .eq('id', Number(id))

      if (error) {
        res.status(400).json({ error: error.message })
        return
      }

      res.status(200).json({ ok: true })
      return
    }

    if (action === 'archive') {
      const { error } = await supabase
        .from('categories')
        .update({ is_active: false, archived_at: new Date().toISOString() })
        .eq('id', Number(id))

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

  res.setHeader('Allow', 'POST,PUT,PATCH')
  res.status(405).json({ error: 'Method not allowed' })
}
