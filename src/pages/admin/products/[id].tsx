import { useMemo, useState } from 'react'
import type { GetServerSideProps } from 'next'
import { requireAdminPage } from '@/lib/adminPage'
import { createServiceRoleClient } from '@/lib/supabaseServer'
import { toInt, toNumber } from '@/lib/serializers'

type Category = {
  id: number
  name: string
}

type ProductImage = {
  id: number
  storage_path: string
  order: number
  is_featured: boolean
  signed_url: string | null
}

type ProductDetails = {
  id?: number
  name: string
  slug: string
  description: string
  specifications: Array<{ key: string; value: string }>
  price: number
  currency: string
  category_id: number | null
  brand: string
  condition: string
  warranty: string
  stock_quantity: number | null
  stock_status: 'unknown' | 'in_stock' | 'out_of_stock'
  is_featured: boolean
  is_active: boolean
  is_bestseller: boolean
  images: ProductImage[]
}

type Props = {
  isNew: boolean
  product: ProductDetails
  categories: Category[]
  bucket: string
}

function emptyProduct(): ProductDetails {
  return {
    name: '',
    slug: '',
    description: '',
    specifications: [{ key: '', value: '' }],
    price: 0,
    currency: 'INR',
    category_id: null,
    brand: '',
    condition: '',
    warranty: '',
    stock_quantity: null,
    stock_status: 'unknown',
    is_featured: false,
    is_active: true,
    is_bestseller: false,
    images: [],
  }
}

export default function ProductEditor({ isNew, product, categories }: Props) {
  const [form, setForm] = useState<ProductDetails>(product)
  const [saving, setSaving] = useState(false)

  const specs = useMemo(
    () => form.specifications.filter((item) => item.key.trim() || item.value.trim()),
    [form.specifications]
  )

  async function saveProduct() {
    setSaving(true)

    const payload = {
      ...form,
      specifications: specs,
      price: Number(form.price),
      stock_quantity: form.stock_quantity === null ? null : Number(form.stock_quantity),
    }

    const endpoint = isNew ? '/api/admin/products' : `/api/admin/products/${form.id}`
    const method = isNew ? 'POST' : 'PUT'

    const response = await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const data = await response.json().catch(() => ({ error: 'Save failed' }))
      alert(data.error || 'Save failed')
      setSaving(false)
      return
    }

    const data = await response.json()
    if (isNew && data.product?.id) {
      window.location.href = `/admin/products/${data.product.id}`
      return
    }

    window.location.reload()
  }

  async function uploadImages(fileList: FileList | null) {
    if (!fileList || !form.id) {
      return
    }

    for (const file of Array.from(fileList)) {
      const signedResponse = await fetch(`/api/admin/products/${form.id}/images`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'signedUpload',
          fileName: file.name,
          contentType: file.type,
        }),
      })

      if (!signedResponse.ok) {
        alert('Could not generate upload URL')
        continue
      }

      const signedData = await signedResponse.json()
      const uploadResponse = await fetch(signedData.signedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
        },
        body: file,
      })

      if (!uploadResponse.ok) {
        alert(`Upload failed for ${file.name}`)
        continue
      }

      await fetch(`/api/admin/products/${form.id}/images`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          storagePath: signedData.storagePath,
        }),
      })
    }

    window.location.reload()
  }

  async function setFeaturedImage(imageId: number) {
    if (!form.id) return

    await fetch(`/api/admin/products/${form.id}/images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'setFeatured',
        imageId,
      }),
    })

    window.location.reload()
  }

  async function deleteImage(imageId: number) {
    if (!form.id) return

    await fetch(`/api/admin/products/${form.id}/images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'delete',
        imageId,
      }),
    })

    window.location.reload()
  }

  async function replaceImage(imageId: number, file: File) {
    if (!form.id) return

    const signedResponse = await fetch(`/api/admin/products/${form.id}/images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'signedUpload',
        fileName: file.name,
        contentType: file.type,
      }),
    })

    if (!signedResponse.ok) {
      alert('Could not generate replace upload URL')
      return
    }

    const signedData = await signedResponse.json()
    const uploadResponse = await fetch(signedData.signedUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type,
      },
      body: file,
    })

    if (!uploadResponse.ok) {
      alert('Replace upload failed')
      return
    }

    await fetch(`/api/admin/products/${form.id}/images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'replace',
        imageId,
        storagePath: signedData.storagePath,
      }),
    })

    window.location.reload()
  }

  async function saveOrdering() {
    if (!form.id) return

    await fetch(`/api/admin/products/${form.id}/images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reorder',
        orderUpdates: form.images.map((image) => ({ id: image.id, order: image.order })),
      }),
    })

    window.location.reload()
  }

  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">{isNew ? 'Create Product' : 'Edit Product'}</h1>

        <div className="bg-white p-6 rounded shadow grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm">Name</span>
            <input className="w-full border rounded p-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-sm">Slug</span>
            <input className="w-full border rounded p-2" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </label>
          <label className="block md:col-span-2">
            <span className="text-sm">Description</span>
            <textarea className="w-full border rounded p-2" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>

          <label className="block">
            <span className="text-sm">Price</span>
            <input className="w-full border rounded p-2" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: toNumber(e.target.value) })} />
          </label>
          <label className="block">
            <span className="text-sm">Currency</span>
            <input className="w-full border rounded p-2" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
          </label>

          <label className="block">
            <span className="text-sm">Category</span>
            <select
              className="w-full border rounded p-2"
              value={form.category_id ?? ''}
              onChange={(e) => setForm({ ...form, category_id: e.target.value ? toInt(e.target.value) : null })}
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm">Brand</span>
            <input className="w-full border rounded p-2" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </label>

          <label className="block">
            <span className="text-sm">Condition</span>
            <input className="w-full border rounded p-2" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} />
          </label>

          <label className="block">
            <span className="text-sm">Warranty</span>
            <input className="w-full border rounded p-2" value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} />
          </label>

          <label className="block">
            <span className="text-sm">Stock quantity</span>
            <input
              className="w-full border rounded p-2"
              type="number"
              value={form.stock_quantity ?? ''}
              onChange={(e) => setForm({ ...form, stock_quantity: e.target.value ? toInt(e.target.value) : null })}
            />
          </label>

          <label className="block">
            <span className="text-sm">Stock status</span>
            <select
              className="w-full border rounded p-2"
              value={form.stock_status}
              onChange={(e) => setForm({ ...form, stock_status: e.target.value as ProductDetails['stock_status'] })}
            >
              <option value="unknown">unknown</option>
              <option value="in_stock">in_stock</option>
              <option value="out_of_stock">out_of_stock</option>
            </select>
          </label>

          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
            <span>Featured</span>
          </label>

          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            <span>Active</span>
          </label>

          <div className="md:col-span-2">
            <h2 className="font-semibold">Specifications</h2>
            <div className="space-y-2 mt-2">
              {form.specifications.map((spec, index) => (
                <div key={index} className="grid grid-cols-2 gap-2">
                  <input
                    className="border rounded p-2"
                    placeholder="Key"
                    value={spec.key}
                    onChange={(e) => {
                      const next = [...form.specifications]
                      next[index] = { ...next[index], key: e.target.value }
                      setForm({ ...form, specifications: next })
                    }}
                  />
                  <input
                    className="border rounded p-2"
                    placeholder="Value"
                    value={spec.value}
                    onChange={(e) => {
                      const next = [...form.specifications]
                      next[index] = { ...next[index], value: e.target.value }
                      setForm({ ...form, specifications: next })
                    }}
                  />
                </div>
              ))}
              <button
                type="button"
                className="text-blue-600"
                onClick={() => setForm({ ...form, specifications: [...form.specifications, { key: '', value: '' }] })}
              >
                + Add specification
              </button>
            </div>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={saveProduct}
              disabled={saving}
              className="bg-blue-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </div>

        {!isNew && form.id ? (
          <div className="bg-white p-6 rounded shadow">
            <h2 className="font-semibold">Product Images</h2>
            <p className="text-sm text-gray-600 mt-1">Uploads use signed URLs generated by server endpoints.</p>
            <input type="file" multiple className="mt-3" onChange={(e) => uploadImages(e.target.files)} />

            <div className="mt-4 space-y-4">
              {form.images.map((image, index) => (
                <div key={image.id} className="flex flex-wrap items-center gap-4 border rounded p-3">
                  {image.signed_url ? (
                    <img src={image.signed_url} alt={`Product image ${index + 1}`} className="h-16 w-16 object-cover rounded" />
                  ) : (
                    <div className="h-16 w-16 bg-gray-100 rounded" />
                  )}
                  <div className="text-sm">{image.storage_path}</div>
                  <label className="text-sm">
                    Order
                    <input
                      type="number"
                      className="border rounded p-1 ml-2 w-20"
                      value={image.order}
                      onChange={(e) => {
                        const next = [...form.images]
                        next[index] = { ...next[index], order: toInt(e.target.value) }
                        setForm({ ...form, images: next })
                      }}
                    />
                  </label>
                  <button className="text-blue-600" type="button" onClick={() => setFeaturedImage(image.id)}>
                    {image.is_featured ? 'Featured image' : 'Set featured'}
                  </button>
                  <label className="text-blue-600 cursor-pointer">
                    Replace
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          void replaceImage(image.id, file)
                        }
                      }}
                    />
                  </label>
                  <button className="text-red-600" type="button" onClick={() => deleteImage(image.id)}>
                    Delete
                  </button>
                </div>
              ))}
            </div>

            {form.images.length > 0 ? (
              <button type="button" className="mt-4 bg-gray-800 text-white px-4 py-2 rounded" onClick={saveOrdering}>
                Save image order
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </main>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async (context) => {
  const guard = await requireAdminPage(context)

  if (!('userId' in guard)) {
    return guard
  }

  const id = String(context.params?.id ?? '')
  const isNew = id === 'new'
  const supabase = createServiceRoleClient()

  const categoryResponse = await supabase
    .from('categories')
    .select('id,name')
    .eq('is_active', true)
    .is('archived_at', null)
    .order('name')

  const categories = categoryResponse.data ?? []

  if (isNew) {
    return {
      props: {
        isNew: true,
        product: emptyProduct(),
        categories,
        bucket: process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || 'product-images',
      },
    }
  }

  const productId = parseInt(id, 10)

  if (Number.isNaN(productId)) {
    return { notFound: true }
  }

  const productResponse = await supabase
    .from('products')
    .select(
      'id,name,slug,description,specifications,price,currency,category_id,brand,condition,warranty,stock_quantity,stock_status,is_featured,is_active,is_bestseller,product_images(id,storage_path,order,is_featured)'
    )
    .eq('id', productId)
    .single()

  if (productResponse.error || !productResponse.data) {
    return { notFound: true }
  }

  const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || 'product-images'
  const images: ProductImage[] = []

  for (const image of productResponse.data.product_images ?? []) {
    const signed = await supabase.storage.from(bucket).createSignedUrl(image.storage_path, 60 * 10)

    images.push({
      id: image.id,
      storage_path: image.storage_path,
      order: image.order,
      is_featured: image.is_featured,
      signed_url: signed.data?.signedUrl ?? null,
    })
  }

  return {
    props: {
      isNew: false,
      product: {
        id: productResponse.data.id,
        name: productResponse.data.name,
        slug: productResponse.data.slug,
        description: productResponse.data.description || '',
        specifications: Array.isArray(productResponse.data.specifications)
          ? productResponse.data.specifications.map((item: { key?: string; label?: string; value?: string }) => ({
              key: item.key || item.label || '',
              value: item.value || '',
            }))
          : [{ key: '', value: '' }],
        price: Number(productResponse.data.price),
        currency: productResponse.data.currency || 'INR',
        category_id: productResponse.data.category_id,
        brand: productResponse.data.brand || '',
        condition: productResponse.data.condition || '',
        warranty: productResponse.data.warranty || '',
        stock_quantity: productResponse.data.stock_quantity,
        stock_status: (productResponse.data.stock_status || 'unknown') as ProductDetails['stock_status'],
        is_featured: productResponse.data.is_featured,
        is_active: productResponse.data.is_active,
        is_bestseller: productResponse.data.is_bestseller,
        images,
      },
      categories,
      bucket,
    },
  }
}
