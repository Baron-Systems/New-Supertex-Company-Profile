import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container py-32">
      <p className="num text-sm font-semibold text-teal-700">404</p>
      <h1 className="h2 mt-3">Page not found · الصفحة غير موجودة</h1>
      <div className="mt-8 flex gap-3">
        <Link href="/en" className="btn-primary">Home</Link>
        <Link href="/ar" className="btn-outline">الرئيسية</Link>
      </div>
    </section>
  );
}
