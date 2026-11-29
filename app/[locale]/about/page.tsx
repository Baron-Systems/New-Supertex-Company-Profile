import { notFound } from "next/navigation";
import { getDictionary, isLocale, pageMetadata } from "@/lib/i18n";
import PageHeader from "@/components/PageHeader";
import About from "@/components/home/About";
import Values from "@/components/home/Values";
import NextChapter from "@/components/home/NextChapter";
import ContactCTA from "@/components/ContactCTA";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) { return pageMetadata((await params).locale, "about"); }

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <>
      <PageHeader locale={locale} t={t} title={t.pages.about.title} lead={t.pages.about.lead} />
      <About t={t} />
      <Values t={t} />
      <NextChapter t={t} />
      <ContactCTA locale={locale} t={t} />
    </>
  );
}
