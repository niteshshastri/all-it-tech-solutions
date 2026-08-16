import Link from 'next/link'
import type { GetServerSideProps } from 'next'
import { requireAdminPage } from '@/lib/adminPage'

export default function AdminIndex() {
  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="mt-3 text-gray-700">Secure admin area with server-side role checks.</p>
        <ul className="mt-6 list-disc ml-6 text-gray-700 space-y-2">
          <li>
            <Link href="/admin/products" className="text-blue-600">
              Manage Products
            </Link>
          </li>
          <li>
            <Link href="/admin/categories" className="text-blue-600">
              Manage Categories
            </Link>
          </li>
        </ul>
      </div>
    </main>
  )
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const guard = await requireAdminPage(context)

  if (!('userId' in guard)) {
    return guard
  }

  return {
    props: {},
  }
}
