import { notFound } from "next/navigation";
import { getDictionary, isLocale, pageMetadata } from "@/lib/i18n";
import PageHeader from "@/components/PageHeader";
import Manufacturers from "@/components/home/Manufacturers";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) { return pageMetadata((await params).locale, "manufacturers"); }

export default async function ManufacturersPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <>
      <PageHeader locale={locale} t={t} title={t.pages.manufacturers.title} lead={t.pages.manufacturers.lead} />
      <Manufacturers t={t} />
    </>
  );
}
