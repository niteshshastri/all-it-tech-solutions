import Link from 'next/link'
import type { GetServerSideProps } from 'next'
import { requireAdminPage } from '@/lib/adminPage'
import { createServiceRoleClient } from '@/lib/supabaseServer'

type ProductRow = {
  id: number
  name: string
  slug: string
  price: number
  currency: string
  stock_quantity: number | null
  stock_status: string
  is_featured: boolean
  is_bestseller: boolean
  is_active: boolean
  archived_at: string | null
  category?: { name: string } | null
  featured_image_url: string | null
}

type Props = {
  products: ProductRow[]
}

export default function AdminProductsPage({ products }: Props) {
  async function runAction(id: number, action: 'toggleFeatured' | 'toggleBestseller' | 'archive') {
    await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })

    window.location.reload()
  }

  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Products</h1>
          <Link href="/admin/products/new" className="bg-blue-600 text-white px-4 py-2 rounded">
            Add Product
          </Link>
        </div>

        <div className="mt-6 bg-white rounded shadow overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Flags</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t">
                  <td className="p-3">
                    <div className="font-medium">{product.name}</div>
                    <div className="text-xs text-gray-500">/{product.slug}</div>
                    {product.featured_image_url ? (
                      <img src={product.featured_image_url} alt={product.name} className="h-12 w-12 object-cover rounded mt-2" />
                    ) : null}
                  </td>
                  <td className="p-3">{product.category?.name ?? '-'}</td>
                  <td className="p-3">
                    {product.currency} {product.price}
                  </td>
                  <td className="p-3">
                    {product.stock_quantity ?? '-'} ({product.stock_status})
                  </td>
                  <td className="p-3 text-xs">
                    <div>{product.is_featured ? 'Featured' : 'Not featured'}</div>
                    <div>{product.is_bestseller ? 'Bestseller' : 'Not bestseller'}</div>
                    <div>{product.is_active ? 'Active' : 'Disabled'}</div>
                    <div>{product.archived_at ? 'Archived' : 'Not archived'}</div>
                  </td>
                  <td className="p-3 space-y-2">
                    <Link href={`/admin/products/${product.id}`} className="block text-blue-600">
                      Edit
                    </Link>
                    <button className="block text-blue-600" onClick={() => runAction(product.id, 'toggleFeatured')}>
                      Toggle featured
                    </button>
                    <button className="block text-blue-600" onClick={() => runAction(product.id, 'toggleBestseller')}>
                      Toggle bestseller
                    </button>
                    <button className="block text-red-600" onClick={() => runAction(product.id, 'archive')}>
                      Archive
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async (context) => {
  const guard = await requireAdminPage(context)

  if (!('userId' in guard)) {
    return guard
  }

  const supabase = createServiceRoleClient()
  const { data: products, error } = await supabase
    .from('products')
    .select('id,name,slug,price,currency,stock_quantity,stock_status,is_featured,is_bestseller,is_active,archived_at,categories(name),product_images(storage_path,is_featured,order)')
    .order('created_at', { ascending: false })

  if (error) {
    return { props: { products: [] } }
  }

  const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || 'product-images'
  const rows: ProductRow[] = []

  for (const product of products ?? []) {
    const categoryValue = Array.isArray(product.categories) ? product.categories[0] : product.categories
    const featuredImage = (product.product_images ?? []).find((image) => image.is_featured) ?? (product.product_images ?? [])[0]
    let featuredImageUrl: string | null = null

    if (featuredImage?.storage_path) {
      const signed = await supabase.storage.from(bucket).createSignedUrl(featuredImage.storage_path, 60 * 10)
      featuredImageUrl = signed.data?.signedUrl ?? null
    }

    rows.push({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      currency: product.currency,
      stock_quantity: product.stock_quantity,
      stock_status: product.stock_status,
      is_featured: product.is_featured,
      is_bestseller: product.is_bestseller,
      is_active: product.is_active,
      archived_at: product.archived_at,
      category: categoryValue,
      featured_image_url: featuredImageUrl,
    })
  }

  return {
    props: {
      products: rows,
    },
  }
}
