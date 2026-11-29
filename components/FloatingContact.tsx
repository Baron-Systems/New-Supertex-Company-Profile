import { site } from "@/lib/site";
import { FacebookIcon, InstagramIcon, WhatsappIcon, YoutubeIcon } from "./icons";

/** Desktop-only vertical contact buttons fixed to the side of the screen (phones use the bottom bar). */
export default function FloatingContact() {
  const items = [
    { href: site.whatsapp, label: "WhatsApp", Icon: WhatsappIcon, accent: true },
    { href: site.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: site.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: site.social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ];
  return (
    <ul className="fixed bottom-8 left-5 z-40 hidden flex-col gap-2 lg:flex">
      {items.map(({ href, label, Icon, accent }) => (
        <li key={label}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
            className={`flex h-11 w-11 items-center justify-center rounded-full shadow-raised transition-transform hover:scale-110 ${accent ? "bg-teal text-navy" : "bg-white text-navy"}`}>
            <Icon className="h-5 w-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
