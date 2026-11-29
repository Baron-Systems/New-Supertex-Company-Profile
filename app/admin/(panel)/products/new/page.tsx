import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import ProductForm from "@/components/admin/ProductForm";

export default async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin" className="text-sm text-slate hover:text-brand">← Products</Link>
      <h1 className="mb-8 mt-2 text-2xl font-semibold text-navy">Add product</h1>
      <ProductForm />
    </>
  );
}
