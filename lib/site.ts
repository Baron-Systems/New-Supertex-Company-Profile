export const site = {
  name: "New Supertex for Medical Supplies",
  shortName: "New Supertex",
  url: process.env.SITE_URL || "https://www.newsupertex.ps",
  phoneDisplay: "+972 59 330 8327",
  phoneTel: "+972593308327",
  whatsapp: "https://wa.me/972593308327",
  email: "info@newsupertex.ps",
  website: "www.newsupertex.ps",
  /** Company location (from the company's Google Maps pin). */
  location: {
    lat: 31.504991,
    lng: 35.076271,
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=31.504991,35.076271",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=31.504991,35.076271",
  },
  social: {
    instagram: "https://www.instagram.com/newsupertex23/",
    facebook: "https://www.facebook.com/profile.php?id=61565055997912",
    youtube: "https://youtube.com/@newsupertex",
  },
} as const;

export function whatsappWithText(text: string) {
  return `${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** Google Maps embed (no API key needed) centred on the company pin. */
export function mapEmbedUrl(locale: string) {
  const { lat, lng } = site.location;
  return `https://www.google.com/maps?q=${lat},${lng}&z=16&hl=${locale}&output=embed`;
}
