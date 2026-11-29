import { site } from "@/lib/site";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./icons";

const items = [
  { href: site.social.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: site.social.facebook, label: "Facebook", Icon: FacebookIcon },
  { href: site.social.youtube, label: "YouTube", Icon: YoutubeIcon },
];

export default function SocialLinks({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const cls =
    tone === "light"
      ? "border-white/20 text-white/80 hover:border-teal hover:text-teal"
      : "border-line text-navy hover:border-navy hover:bg-navy hover:text-white";
  return (
    <ul className="flex gap-2">
      {items.map(({ href, label, Icon }) => (
        <li key={label}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
            className={`flex h-10 w-10 items-center justify-center rounded border transition-colors ${cls}`}>
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  );
}
