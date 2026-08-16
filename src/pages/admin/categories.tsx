import { useState } from 'react'
import type { GetServerSideProps } from 'next'
import { requireAdminPage } from '@/lib/adminPage'
import { createServiceRoleClient } from '@/lib/supabaseServer'

type Category = {
  id: number
  name: string
  slug: string
  description: string | null
  is_active: boolean
  archived_at: string | null
}

type Props = {
  categories: Category[]
}

export default function AdminCategoriesPage({ categories }: Props) {
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')

  async function createCategory() {
    const response = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, slug, description }),
    })

    if (!response.ok) {
      const data = await response.json().catch(() => ({ error: 'Failed to create category' }))
      alert(data.error || 'Failed to create category')
      return
    }

    window.location.reload()
  }

  async function updateCategory(category: Category) {
    const nextName = prompt('Name', category.name)
    if (!nextName) return

    const nextSlug = prompt('Slug', category.slug)
    if (!nextSlug) return

    const nextDescription = prompt('Description', category.description || '')

    await fetch('/api/admin/categories', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: category.id, name: nextName, slug: nextSlug, description: nextDescription }),
    })

    window.location.reload()
  }

  async function disableCategory(category: Category) {
    await fetch('/api/admin/categories', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: category.id, action: 'toggleActive' }),
    })

    window.location.reload()
  }

  async function archiveCategory(category: Category) {
    await fetch('/api/admin/categories', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: category.id, action: 'archive' }),
    })

    window.location.reload()
  }

  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Category Management</h1>

        <div className="bg-white p-4 rounded shadow space-y-3">
          <h2 className="font-semibold">Create category</h2>
          <input
            className="w-full border rounded p-2"
            placeholder="Category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input className="w-full border rounded p-2" placeholder="Slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
          <textarea
            className="w-full border rounded p-2"
            rows={3}
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={createCategory}>
            Create
          </button>
        </div>

        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Slug</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id} className="border-t">
                  <td className="p-3">{category.name}</td>
                  <td className="p-3">{category.slug}</td>
                  <td className="p-3">{category.archived_at ? 'Archived' : category.is_active ? 'Active' : 'Disabled'}</td>
                  <td className="p-3 space-x-3">
                    <button className="text-blue-600" onClick={() => updateCategory(category)}>
                      Edit
                    </button>
                    <button className="text-blue-600" onClick={() => disableCategory(category)}>
                      {category.is_active ? 'Disable' : 'Enable'}
                    </button>
                    <button className="text-red-600" onClick={() => archiveCategory(category)}>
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
  const { data } = await supabase
    .from('categories')
    .select('id,name,slug,description,is_active,archived_at')
    .order('name')

  return {
    props: {
      categories: data ?? [],
    },
  }
}
