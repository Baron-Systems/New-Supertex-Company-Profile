import { notFound } from "next/navigation";
import { getDictionary, isLocale, pageMetadata } from "@/lib/i18n";
import PageHeader from "@/components/PageHeader";
import Solutions from "@/components/home/Solutions";
import ContactCTA from "@/components/ContactCTA";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) { return pageMetadata((await params).locale, "solutions"); }

export default async function SolutionsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <>
      <PageHeader locale={locale} t={t} title={t.pages.solutions.title} lead={t.pages.solutions.lead} />
      <Solutions t={t} />
      <ContactCTA locale={locale} t={t} />
    </>
  );
}
