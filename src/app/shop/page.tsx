const sampleProducts = [
  { name: "HP ProBook 440 G9", category: "Laptops", verifyRequired: true },
  { name: "Canon PIXMA G3010", category: "Printers", verifyRequired: true },
  { name: "TP-Link Archer C6", category: "Networking", verifyRequired: true },
];

export default function ShopPage() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Shop</h1>
      <p className="text-slate-700">
        Seed products are intentionally marked with <code>verify_required=true</code> and unknown stock. Admin
        verification is required before fulfilling orders.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sampleProducts.map((product) => (
          <article key={product.name} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">{product.name}</h2>
            <p className="text-sm text-slate-600">Category: {product.category}</p>
            {product.verifyRequired ? (
              <p className="mt-2 inline-flex rounded bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
                Verify stock before order confirmation
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
