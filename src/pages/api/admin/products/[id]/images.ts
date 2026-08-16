import crypto from 'crypto'
import type { NextApiRequest, NextApiResponse } from 'next'
import { requireAdminApi } from '@/lib/auth'
import { createServiceRoleClient } from '@/lib/supabaseServer'

function getBucket() {
  return process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || 'product-images'
}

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

  const productId = Number(req.query.id)
  if (Number.isNaN(productId)) {
    res.status(400).json({ error: 'Invalid product id' })
    return
  }

  const action = req.body?.action
  const supabase = createServiceRoleClient()
  const bucket = getBucket()

  if (action === 'signedUpload') {
    const fileName = String(req.body?.fileName || 'image')
    const extension = fileName.includes('.') ? fileName.split('.').pop() : 'jpg'
    const safeExtension = extension?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg'
    const storagePath = `products/${productId}/${Date.now()}-${crypto.randomUUID()}.${safeExtension}`

    const { data, error } = await supabase.storage.from(bucket).createSignedUploadUrl(storagePath)

    if (error || !data) {
      res.status(400).json({ error: error?.message || 'Unable to create upload URL' })
      return
    }

    res.status(200).json({ signedUrl: data.signedUrl, token: data.token, storagePath })
    return
  }

  if (action === 'create') {
    const storagePath = String(req.body?.storagePath || '')
    if (!storagePath) {
      res.status(400).json({ error: 'storagePath is required' })
      return
    }

    const { data: existing } = await supabase.from('product_images').select('id').eq('product_id', productId).limit(1)

    const { error } = await supabase.from('product_images').insert({
      product_id: productId,
      storage_path: storagePath,
      is_featured: (existing?.length || 0) === 0,
      order: Date.now(),
    })

    if (error) {
      res.status(400).json({ error: error.message })
      return
    }

    res.status(200).json({ ok: true })
    return
  }

  if (action === 'setFeatured') {
    const imageId = Number(req.body?.imageId)
    if (Number.isNaN(imageId)) {
      res.status(400).json({ error: 'imageId is required' })
      return
    }

    await supabase.from('product_images').update({ is_featured: false }).eq('product_id', productId)
    const { error } = await supabase.from('product_images').update({ is_featured: true }).eq('id', imageId).eq('product_id', productId)

    if (error) {
      res.status(400).json({ error: error.message })
      return
    }

    res.status(200).json({ ok: true })
    return
  }

  if (action === 'reorder') {
    const updates = Array.isArray(req.body?.orderUpdates) ? req.body.orderUpdates : []

    for (const item of updates) {
      const imageId = Number(item.id)
      const order = Number(item.order)

      if (Number.isNaN(imageId) || Number.isNaN(order)) {
        continue
      }

      await supabase.from('product_images').update({ order }).eq('id', imageId).eq('product_id', productId)
    }

    res.status(200).json({ ok: true })
    return
  }

  if (action === 'delete') {
    const imageId = Number(req.body?.imageId)

    if (Number.isNaN(imageId)) {
      res.status(400).json({ error: 'imageId is required' })
      return
    }

    const { data: row } = await supabase
      .from('product_images')
      .select('id,storage_path,is_featured')
      .eq('id', imageId)
      .eq('product_id', productId)
      .single()

    if (!row) {
      res.status(404).json({ error: 'Image not found' })
      return
    }

    await supabase.storage.from(bucket).remove([row.storage_path])
    const { error } = await supabase.from('product_images').delete().eq('id', imageId).eq('product_id', productId)

    if (error) {
      res.status(400).json({ error: error.message })
      return
    }

    if (row.is_featured) {
      const { data: nextImage } = await supabase
        .from('product_images')
        .select('id')
        .eq('product_id', productId)
        .order('order', { ascending: true })
        .limit(1)
        .single()

      if (nextImage?.id) {
        await supabase.from('product_images').update({ is_featured: true }).eq('id', nextImage.id)
      }
    }

    res.status(200).json({ ok: true })
    return
  }

  if (action === 'replace') {
    const imageId = Number(req.body?.imageId)
    const storagePath = String(req.body?.storagePath || '')

    if (Number.isNaN(imageId) || !storagePath) {
      res.status(400).json({ error: 'imageId and storagePath are required' })
      return
    }

    const { data: current } = await supabase
      .from('product_images')
      .select('storage_path')
      .eq('id', imageId)
      .eq('product_id', productId)
      .single()

    const { error } = await supabase
      .from('product_images')
      .update({ storage_path: storagePath })
      .eq('id', imageId)
      .eq('product_id', productId)

    if (error) {
      res.status(400).json({ error: error.message })
      return
    }

    if (current?.storage_path) {
      await supabase.storage.from(bucket).remove([current.storage_path])
    }

    res.status(200).json({ ok: true })
    return
  }

  res.status(400).json({ error: 'Unsupported action' })
}
