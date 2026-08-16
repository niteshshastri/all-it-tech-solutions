import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <header className="max-w-6xl mx-auto flex items-center justify-between py-6">
        <h1 className="text-2xl font-bold">All Tech IT Solution</h1>
        <nav className="space-x-4">
          <Link href="/shop">Shop</Link>
          <Link href="/admin">Admin</Link>
        </nav>
      </header>

      <section className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 py-8">
        <div className="col-span-2 p-6 bg-white rounded shadow">
          <h2 className="text-xl font-semibold">Welcome</h2>
          <p className="mt-3 text-gray-700">Discover laptops, refurbished laptops, desktops, monitors and accessories available in Pune. Product catalog and stock must be verified by the admin after migration.</p>
          <div className="mt-4">
            <Link className="inline-block bg-blue-600 text-white px-4 py-2 rounded" href="/shop">Start Shopping</Link>
          </div>
        </div>
        <aside className="p-6 bg-white rounded shadow">
          <h3 className="font-semibold">Contact</h3>
          <p className="mt-2">Phone: 8888436060</p>
          <p>Email: alltechitsolutionpune@gmail.com</p>
          <p className="mt-4 text-sm text-gray-500">Address: Shree Laxmi Krupa Building, Bhairavnath Chowk, Hadapsar, Pune</p>
        </aside>
      </section>
    </main>
  )
}
