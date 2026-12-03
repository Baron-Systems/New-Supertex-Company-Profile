import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import NewsForm from "@/components/admin/NewsForm";

export default async function NewNews() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/news" className="text-sm text-slate hover:text-brand">← News</Link>
      <h1 className="mb-8 mt-2 text-2xl font-semibold text-navy">Add article</h1>
      <NewsForm />
    </>
  );
}
