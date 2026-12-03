import { Globe, Mail, MapPin, Phone } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { site } from "@/lib/site";
import { WhatsappIcon } from "../icons";
import SocialLinks from "../SocialLinks";

/** Contact details list (used on the contact page). */
export default function ContactDetails({ t }: { t: Dictionary }) {
  const c = t.contact;
  const rows = [
    { label: c.phone, value: site.phoneDisplay, href: `tel:${site.phoneTel}`, Icon: Phone, ltr: true },
    { label: c.whatsapp, value: c.whatsappValue, href: site.whatsapp, Icon: WhatsappIcon, external: true },
    { label: c.email, value: site.email, href: `mailto:${site.email}`, Icon: Mail, ltr: true },
    { label: c.website, value: site.website, href: site.url, Icon: Globe, ltr: true, external: true },
    { label: c.location, value: c.locationValue, href: site.location.mapsUrl, Icon: MapPin, external: true },
  ];
  return (
    <div>
      <ul className="space-y-3">
        {rows.map(({ label, value, href, Icon, ltr, external }) => {
          const inner = (
            <>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-teal text-navy">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-teal-700">{label}</span>
                <span className={`mt-0.5 block break-words font-semibold text-navy ${href ? "group-hover:text-brand" : ""}`}><bdi dir={ltr ? "ltr" : undefined}>{value}</bdi></span>
              </span>
            </>
          );
          return (
            <li key={label}>
              {href ? (
                <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex items-center gap-4 rounded border border-line bg-white p-4 transition-shadow hover:shadow-card">{inner}</a>
              ) : (
                <div className="flex items-center gap-4 rounded border border-line bg-white p-4">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-8 text-sm font-semibold text-navy">{c.follow}</p>
      <div className="mt-3"><SocialLinks /></div>
    </div>
  );
}
