export default function AdminIndex() {
  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="mt-3 text-gray-700">This dashboard requires Supabase auth and will be protected by RLS and server checks.</p>
        <ul className="mt-6 list-disc ml-6 text-gray-700">
          <li>Products</li>
          <li>Orders</li>
          <li>Business Settings</li>
        </ul>
      </div>
    </main>
  )
}
