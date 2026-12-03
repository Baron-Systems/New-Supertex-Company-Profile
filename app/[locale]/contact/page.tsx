import { notFound } from "next/navigation";
import { getDictionary, isLocale, pageMetadata } from "@/lib/i18n";
import PageHeader from "@/components/PageHeader";
import ContactDetails from "@/components/home/Contact";
import QuoteForm from "@/components/QuoteForm";
import { MapPin, Navigation } from "lucide-react";
import { mapEmbedUrl, site } from "@/lib/site";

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
      <section id="map" aria-labelledby="map-title" className="section !pt-0 bg-paper">
        <div className="container">
          <div className="overflow-hidden rounded-lg border border-line bg-white shadow-card">
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between md:px-8">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-teal text-navy"><MapPin className="h-5 w-5" /></span>
                <div>
                  <h2 id="map-title" className="font-bold text-navy">{t.contact.mapTitle}</h2>
                  <p className="text-sm text-slate">{t.contact.locationValue}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={site.location.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary"><Navigation className="h-4 w-4" />{t.contact.directions}</a>
                <a href={site.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">{t.contact.openMap}</a>
              </div>
            </div>
            <iframe
              title={t.contact.mapTitle}
              src={mapEmbedUrl(locale)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-[320px] w-full border-0 md:h-[420px]"
            />
          </div>
        </div>
      </section>
    </>
  );
}
