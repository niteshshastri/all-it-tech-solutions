const adminChecklist = [
  "Invite initial admin user: shastriniteshns7@gmail.com",
  "Configure Supabase Storage bucket: product-images",
  "Review and apply RLS policies from README",
  "Enable server-side stock and price validation before public ordering",
];

export default function AdminPage() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Admin</h1>
      <p className="text-slate-700">
        This page is scaffolded for future admin features like product CRUD, stock control, payment verification,
        and order management.
      </p>
      <ul className="space-y-2">
        {adminChecklist.map((item) => (
          <li key={item} className="rounded-md border border-slate-200 bg-white p-3 text-sm">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
