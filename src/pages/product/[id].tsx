import { useRouter } from 'next/router'

export default function ProductDetail() {
  const router = useRouter()
  const { id } = router.query

  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
        <h1 className="text-xl font-semibold">Product {id}</h1>
        <p className="text-gray-600 mt-3">Product detail page. Data will be loaded from Supabase.</p>
      </div>
    </main>
  )
}
