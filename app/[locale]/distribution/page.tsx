import { notFound } from "next/navigation";
import { getDictionary, isLocale, pageMetadata } from "@/lib/i18n";
import PageHeader from "@/components/PageHeader";
import Infrastructure from "@/components/home/Infrastructure";
import Sourcing from "@/components/home/Sourcing";
import ContactCTA from "@/components/ContactCTA";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) { return pageMetadata((await params).locale, "distribution"); }

export default async function DistributionPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <>
      <PageHeader locale={locale} t={t} title={t.pages.distribution.title} lead={t.pages.distribution.lead} />
      <Sourcing t={t} />
      <Infrastructure t={t} locale={locale} />
      <ContactCTA locale={locale} t={t} />
    </>
  );
}
