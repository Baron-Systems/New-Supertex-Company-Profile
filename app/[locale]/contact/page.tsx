import { notFound } from "next/navigation";
import { getDictionary, isLocale, pageMetadata } from "@/lib/i18n";
import PageHeader from "@/components/PageHeader";
import ContactDetails from "@/components/home/Contact";
import QuoteForm from "@/components/QuoteForm";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ product?: string }> };
export async function generateMetadata({ params }: Props) { return pageMetadata((await params).locale, "contact"); }

export default async function ContactPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const product = String((await searchParams).product ?? "").slice(0, 200);
  return (
    <>
      <PageHeader locale={locale} t={t} title={t.pages.contact.title} lead={t.pages.contact.lead} />
      <section className="section bg-paper">
        <div className="container grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="kicker">{t.contact.kicker}</p>
            <h2 className="h2 mt-4">{t.contact.title}</h2>
            <p className="mt-3 text-slate">{t.contact.lead}</p>
            <div className="mt-8"><ContactDetails t={t} /></div>
          </div>
          <div id="quote" className="scroll-mt-24 lg:scroll-mt-36 lg:col-span-7">
            <div className="rounded-lg bg-white p-6 shadow-card md:p-10">
              <p className="kicker">{t.quote.kicker}</p>
              <h2 className="h2 mt-4">{t.quote.title}</h2>
              <p className="mb-8 mt-3 text-slate">{t.quote.lead}</p>
              <QuoteForm locale={locale} labels={t.quote} basketLabels={t.basket} product={product} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
